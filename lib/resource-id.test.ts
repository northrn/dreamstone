import assert from 'node:assert/strict'
import test from 'node:test'
import { isSafeResourceId } from './resource-id.ts'

function upstreamPath(collection: 'projects' | 'chats', id: string) {
  return new URL(`https://api.v0.dev/v1/${collection}/${id}`).pathname
}

test('accepts ordinary resource ids', () => {
  for (const id of [
    'proj_ok',
    'chat_123',
    '550e8400-e29b-41d4-a716-446655440000',
  ]) {
    assert.equal(isSafeResourceId(id), true)
    assert.equal(upstreamPath('projects', id), `/v1/projects/${id}`)
  }
})

test('rejects ids that retarget the v0 request path', () => {
  const cases: Array<[string, string]> = [
    ['../user/billing', '/v1/user/billing'],
    ['proj_123/env-vars', '/v1/projects/proj_123/env-vars'],
    ['../projects/proj_victim', '/v1/projects/proj_victim'],
  ]

  for (const [id, pathname] of cases) {
    assert.equal(isSafeResourceId(id), false)
    assert.equal(upstreamPath('projects', id), pathname)
  }

  assert.equal(
    upstreamPath('chats', '../projects/proj_victim'),
    '/v1/projects/proj_victim',
  )
  assert.equal(
    new URL(
      'https://api.v0.dev/v1/chats/../projects/victim/env-vars?/messages',
    ).pathname,
    '/v1/projects/victim/env-vars',
  )
})

test('rejects encoded traversal that decodes into a different path', () => {
  for (const id of [
    '..%2Fuser%2Fbilling',
    'proj_123%2Fenv-vars',
    '%2e%2e%2fuser%2fbilling',
    '%252e%252e%252fuser',
    '../user/billing?drop',
    '..%2Fuser%2Fbilling%3Fdrop',
    'proj%5Cenv',
    'a%2fb',
  ]) {
    assert.equal(isSafeResourceId(id), false, id)
  }
})

test('rejects empty, non-string, and oversized ids', () => {
  assert.equal(isSafeResourceId(''), false)
  assert.equal(isSafeResourceId(undefined), false)
  assert.equal(isSafeResourceId(12), false)
  assert.equal(isSafeResourceId('a'.repeat(257)), false)
  assert.equal(isSafeResourceId('%'), false)
})
