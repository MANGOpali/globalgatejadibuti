// Local self-test for api/lead.js — no real token or network needed (fetch is mocked).
// Run: node scripts/test-lead-api.mjs
import assert from 'node:assert/strict'
import handler, { resetRateLimit } from '../api/lead.js'

const ORIGIN = 'https://www.globalgateconsultancyjadibuti.com.np'
let ipCounter = 0
let fetchCalls = []
let fetchStatus = 200
globalThis.fetch = async (url, init) => {
  fetchCalls.push({ url, init })
  return { ok: fetchStatus < 300, status: fetchStatus, json: async () => ({}) }
}

const valid = () => ({
  name: '  Ramesh Shrestha ',
  phone: '+977 98-1234-5678',
  email: 'ramesh@example.com',
  destination: 'United Kingdom',
  service: 'Visa Assistance',
  message: 'Hello\r\nI want to study in the UK.',
  sourcePage: '/destinations/uk',
  company: '',
  elapsedMs: 12000,
  unexpected: 'should be dropped',
  _id: 'evil',
})

async function call({ method = 'POST', origin = ORIGIN, body = valid(), ip, contentType = 'application/json' } = {}) {
  const headers = { origin, 'content-type': contentType, 'x-forwarded-for': ip || `10.0.0.${++ipCounter}` }
  const res = {
    statusCode: 0, headers: {}, body: '',
    setHeader(k, v) { this.headers[k.toLowerCase()] = v },
    end(chunk) { this.body = chunk || '' },
  }
  await handler({ method, headers, body }, res)
  return { status: res.statusCode, json: res.body ? JSON.parse(res.body) : null }
}

const results = []
async function test(name, fn) {
  fetchCalls = []
  fetchStatus = 200
  resetRateLimit()
  try { await fn(); results.push(['PASS', name]) } catch (err) { results.push(['FAIL', name, err.message]); process.exitCode = 1 }
}

await test('missing token -> 503 not-configured', async () => {
  delete process.env.SANITY_WRITE_TOKEN
  const r = await call()
  assert.equal(r.status, 503)
  assert.deepEqual(r.json, { ok: false, reason: 'not-configured' })
  assert.equal(fetchCalls.length, 0)
})

process.env.SANITY_WRITE_TOKEN = 'test-token-secret'

await test('GET -> 405', async () => {
  assert.equal((await call({ method: 'GET' })).status, 405)
})

await test('bad origin -> 403', async () => {
  assert.equal((await call({ origin: 'https://evil.example.com' })).status, 403)
  assert.equal((await call({ origin: null })).status, 403)
  assert.equal((await call({ origin: 'https://www.globalgateconsultancyjadibuti.com.np.evil.com' })).status, 403)
})

await test('allowed origins pass the origin check', async () => {
  for (const origin of ['https://globalgateconsultancyjadibuti.com.np', 'https://globalgatejadibuti-git-admin-portal-mangopalis-projects.vercel.app', 'https://globalgatejadibuti.vercel.app', 'http://localhost:5173']) {
    assert.equal((await call({ origin })).status, 200, origin)
  }
})

await test('non-JSON content type -> 415', async () => {
  assert.equal((await call({ contentType: 'text/plain' })).status, 415)
})

await test('honeypot filled -> fake 200, nothing saved', async () => {
  const r = await call({ body: { ...valid(), company: 'Acme SEO' } })
  assert.equal(r.status, 200)
  assert.deepEqual(r.json, { ok: true })
  assert.equal(fetchCalls.length, 0)
})

await test('too fast -> 400 too-fast', async () => {
  assert.deepEqual((await call({ body: { ...valid(), elapsedMs: 900 } })).json, { ok: false, reason: 'too-fast' })
  assert.equal((await call({ body: { ...valid(), elapsedMs: undefined } })).status, 400)
  assert.equal(fetchCalls.length, 0)
})

await test('missing name/phone -> 400', async () => {
  assert.equal((await call({ body: { ...valid(), name: '   ' } })).json.reason, 'missing-fields')
  assert.equal((await call({ body: { ...valid(), phone: '' } })).json.reason, 'missing-fields')
})

await test('invalid phone -> 400', async () => {
  for (const phone of ['call me maybe', '98123<script>', '12345', '+977 98 1234 5678 9999 00']) {
    assert.equal((await call({ body: { ...valid(), phone } })).json.reason, 'invalid-phone', phone)
  }
})

await test('valid lead -> mutation body shape', async () => {
  const r = await call()
  assert.deepEqual(r.json, { ok: true })
  assert.equal(fetchCalls.length, 1)
  const { url, init } = fetchCalls[0]
  assert.equal(url, 'https://ma4cwx8o.api.sanity.io/v2025-01-01/data/mutate/production')
  assert.equal(init.method, 'POST')
  assert.equal(init.headers.Authorization, 'Bearer test-token-secret')
  const { mutations } = JSON.parse(init.body)
  assert.equal(mutations.length, 1)
  const doc = mutations[0].create
  assert.match(doc._id, /^leads\.[0-9a-f-]{36}$/)
  assert.equal(doc._type, 'lead')
  assert.equal(doc.status, 'new')
  assert.equal(new Date(doc.createdAt).toISOString(), doc.createdAt)
  assert.equal(doc.name, 'Ramesh Shrestha')
  assert.equal(doc.phone, '+977 98-1234-5678')
  assert.equal(doc.message, 'Hello\nI want to study in the UK.')
  assert.equal(doc.sourcePage, '/destinations/uk')
  assert.deepEqual(Object.keys(doc).sort(), ['_id', '_type', 'createdAt', 'destination', 'email', 'message', 'name', 'phone', 'service', 'sourcePage', 'status'])
})

await test('long fields are truncated, bad sourcePage dropped', async () => {
  await call({ body: { ...valid(), message: 'x'.repeat(10000), sourcePage: 'https://evil.com', name: 7 } })
  assert.equal(fetchCalls.length, 0) // name 7 (not a string) -> missing-fields
  await call({ body: { ...valid(), message: 'x'.repeat(10000), sourcePage: 'https://evil.com' } })
  const doc = JSON.parse(fetchCalls[0].init.body).mutations[0].create
  assert.equal(doc.message.length, 3000)
  assert.equal(doc.sourcePage, '')
})

await test('Sanity failure -> 502 without leaking details', async () => {
  fetchStatus = 401
  const r = await call()
  assert.equal(r.status, 502)
  assert.deepEqual(r.json, { ok: false, reason: 'save-failed' })
  assert.ok(!JSON.stringify(r.json).includes('test-token-secret'))
})

await test('rate limit: 6th request from one IP in 10 min -> 429', async () => {
  const statuses = []
  for (let i = 0; i < 6; i++) statuses.push((await call({ ip: '203.0.113.9' })).status)
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429])
  assert.equal((await call({ ip: '203.0.113.10' })).status, 200)
})

for (const [status, name, err] of results) console.log(`${status}  ${name}${err ? `\n      ${err}` : ''}`)
console.log(process.exitCode ? '\nSome tests failed.' : `\nAll ${results.length} tests passed.`)
