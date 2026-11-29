import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ConfigService } from '@nestjs/config'
import { SupabaseGateway } from '../dist/modules/auth/supabase.gateway.js'

test('Auth diagnostics report the effective host and bounded upstream code without secrets', async (t) => {
  const gateway = new SupabaseGateway(new ConfigService({
    SUPABASE_URL: 'https://fixture.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_fixture',
  }))
  const logs = []
  t.mock.method(gateway.logger, 'log', message => logs.push(message))
  t.mock.method(gateway.logger, 'warn', message => logs.push(message))
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    code: 'session_not_found', message: 'private-upstream-detail',
  }, { status: 401, headers: { 'x-supabase-api-version': '2024-01-01' } }))
  gateway.onModuleInit()
  await assert.rejects(gateway.verifyToken('private-access-token'), error => {
    assert.equal(error.getStatus(), 401)
    assert.equal(error.message, 'Invalid or expired access token')
    return true
  })
  assert.deepEqual(logs, [
    'Supabase Auth target: fixture.supabase.co',
    // The SDK maps session_not_found to AuthSessionMissingError (status 400).
    'Supabase Auth rejected: host=fixture.supabase.co status=400 code=session_not_found',
  ])
})

test('Auth diagnostics never log arbitrary upstream codes or messages', async (t) => {
  const gateway = new SupabaseGateway(new ConfigService({
    SUPABASE_URL: 'https://fixture.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_fixture',
  }))
  const logs = []
  t.mock.method(gateway.logger, 'warn', message => logs.push(message))
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    code: 'private-data\ninjected-log', message: 'private-upstream-detail',
  }, { status: 403, headers: { 'x-supabase-api-version': '2024-01-01' } }))
  await assert.rejects(gateway.verifyToken('private-access-token'))
  assert.deepEqual(logs, ['Supabase Auth rejected: host=fixture.supabase.co status=403 code=unspecified'])
})

test('gateway errors without an Auth code identify an invalid API key without leaking the message', async (t) => {
  const gateway = new SupabaseGateway(new ConfigService({
    SUPABASE_URL: 'https://fixture.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_fixture',
  }))
  const logs = []
  t.mock.method(gateway.logger, 'warn', message => logs.push(message))
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    message: 'Invalid API key: private-upstream-detail',
  }, { status: 401 }))
  await assert.rejects(gateway.verifyToken('private-access-token'), error => error.getStatus() === 401)
  assert.deepEqual(logs, ['Supabase Auth rejected: host=fixture.supabase.co status=401 code=invalid_api_key'])
})
