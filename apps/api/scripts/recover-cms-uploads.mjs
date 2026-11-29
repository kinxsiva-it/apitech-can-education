import { readFile } from 'node:fs/promises'
import { parseEnv } from 'node:util'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Dry run is read-only. Apply claims each ID atomically before calling Storage. */
export async function recoverUploads(client, { apply = false } = {}) {
  const listed = await client.rpc('list_cms_upload_cleanup')
  if (listed.error || !Array.isArray(listed.data) || listed.data.length > 50 ||
    listed.data.some(job => !uuid.test(job?.id ?? ''))) throw new Error('Cannot list upload recovery tasks')
  const result = { candidates: listed.data.length, removed: 0, skipped: 0, failed: 0, apply }
  if (!apply) return result
  for (const job of listed.data) {
    try {
      const claim = await client.rpc('claim_cms_upload_cleanup', { p_id: job.id })
      if (claim.error) throw new Error('Cannot claim upload')
      if (claim.data === null) { result.skipped++; continue }
      // Only the canonical path for this exact intent may be removed.
      const parts = typeof claim.data === 'string' ? claim.data.split('/') : []
      if (parts.length !== 2 || !uuid.test(parts[0]) || parts[1] !== `${job.id}.webp`) throw new Error('Invalid recovery path')
      const removed = await client.storage.from('cms-images').remove([claim.data])
      if (removed.error) throw new Error('Storage cleanup failed')
      result.removed++
    } catch {
      // Keep the intent for retry. Do not expose upstream responses or secrets.
      result.failed++
    }
  }
  return result
}

async function main() {
  if (process.argv.slice(2).some(arg => arg !== '--apply')) throw new Error('Use --apply or no arguments')
  let file = {}
  try { file = parseEnv(await readFile(new URL('../.env.local', import.meta.url), 'utf8')) } catch { /* Injected env is also supported. */ }
  const env = { ...file, ...process.env }
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
    console.error('Set SUPABASE_URL and server-only SUPABASE_SECRET_KEY in apps/api/.env.local or the server environment.')
    process.exitCode = 1
    return
  }
  const client = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(10000) }) },
  })
  const result = await recoverUploads(client, { apply: process.argv.includes('--apply') })
  console.log(JSON.stringify(result))
  if (result.failed) process.exitCode = 1
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main().catch(() => {
  console.error('Upload recovery failed. Check server configuration and migration status. No secrets logged.')
  process.exitCode = 1
})
