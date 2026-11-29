import { readFile } from 'node:fs/promises'
import { parseEnv } from 'node:util'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

// Read configuration with each app's precedence. Print no keys or user tokens.
const root = new URL('../', import.meta.url)
async function apiEnv() {
  let result = {}
  for (const name of ['.env', '.env.local']) {
    try { result = { ...result, ...parseEnv(await readFile(new URL(`apps/api/${name}`, root), 'utf8')) } }
    catch (error) { if (error.code !== 'ENOENT') throw error }
  }
  return { ...result, ...process.env }
}
const api = await apiEnv()
const admin = loadEnv('development', fileURLToPath(new URL('apps/admin-web/', root)), 'VITE_')
const configs = [
  { app: 'admin-web', url: admin.VITE_SUPABASE_URL, key: admin.VITE_SUPABASE_PUBLISHABLE_KEY },
  { app: 'api', url: api.SUPABASE_URL, key: api.SUPABASE_PUBLISHABLE_KEY },
].map(config => ({ ...config, url: config.url?.trim().replace(/\/$/, ''), key: config.key?.trim() }))
console.log(JSON.stringify({
  node: process.version,
  sameUrl: configs[0].url === configs[1].url,
  samePublishableKey: configs[0].key === configs[1].key,
  apiShellOverridesUrl: Object.hasOwn(process.env, 'SUPABASE_URL'),
  apiShellOverridesKey: Object.hasOwn(process.env, 'SUPABASE_PUBLISHABLE_KEY'),
  adminShellOverridesUrl: Object.hasOwn(process.env, 'VITE_SUPABASE_URL'),
  adminShellOverridesKey: Object.hasOwn(process.env, 'VITE_SUPABASE_PUBLISHABLE_KEY'),
}, null, 2))
for (const config of configs) {
  let url
  try {
    url = new URL(config.url)
    if (url.protocol !== 'https:' || url.pathname !== '/' || url.username || url.password || url.search || url.hash) throw new Error('Invalid URL')
  } catch {
    console.log(JSON.stringify({ app: config.app, result: 'invalid_or_missing_https_origin' }))
    process.exitCode = 1
    continue
  }
  if (!config.key || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.key)) {
    console.log(JSON.stringify({ app: config.app, host: url.hostname, result: 'invalid_or_missing_publishable_key_format' }))
    process.exitCode = 1
    continue
  }
  try {
    const response = await fetch(`${config.url}/auth/v1/settings`, {
      headers: { apikey: config.key }, signal: AbortSignal.timeout(10000),
    })
    console.log(JSON.stringify({
      app: config.app, host: url.hostname, settingsStatus: response.status,
      result: response.ok ? 'key_accepted' : [401, 403].includes(response.status) ? 'key_or_gateway_rejected' : 'upstream_unavailable',
    }))
    if (!response.ok) process.exitCode = 1
  } catch {
    console.log(JSON.stringify({ app: config.app, host: url.hostname, result: 'network_or_tls_failure' }))
    process.exitCode = 1
  }
}
// This checks key/connectivity only, not a user's session, role or password.
