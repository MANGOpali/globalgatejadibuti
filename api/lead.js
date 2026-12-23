// Vercel serverless function: saves a contact-form enquiry as a private "lead" document in Sanity.
// The browser also sends the same enquiry by EmailJS, so this endpoint failing never loses a message.
// See LEADS.md for setup (SANITY_WRITE_TOKEN) and the spam protections.
import { randomUUID } from 'node:crypto'

const PROJECT_ID = 'ma4cwx8o'
const DATASET = 'production'
const API_VERSION = 'v2025-01-01'
const MUTATE_URL = `https://${PROJECT_ID}.api.sanity.io/${API_VERSION}/data/mutate/${DATASET}`

const MIN_ELAPSED_MS = 3000 // humans need more than 3 s to fill the form
const RATE_LIMIT = 5 // submissions…
const RATE_WINDOW_MS = 10 * 60 * 1000 // …per IP per 10 minutes (per function instance, best effort)

const ALLOWED_ORIGINS = [
  /^https:\/\/(www\.)?globalgateconsultancyjadibuti\.com\.np$/,
  /^https:\/\/globalgatejadibuti(-[a-z0-9-]+-mangopalis-projects)?\.vercel\.app$/, // production alias + this team's preview deployments
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
]

const LIMITS = { name: 100, phone: 30, email: 200, destination: 80, service: 80, message: 3000, sourcePage: 200 }

const hits = new Map() // ip -> array of timestamps

export function isAllowedOrigin(origin) {
  return typeof origin === 'string' && ALLOWED_ORIGINS.some((re) => re.test(origin))
}

function rateLimited(ip, now = Date.now()) {
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) {
    // keep memory bounded: drop IPs with no recent hits
    for (const [key, times] of hits) if (!times.some((t) => now - t < RATE_WINDOW_MS)) hits.delete(key)
  }
  return recent.length > RATE_LIMIT
}

export function resetRateLimit() {
  hits.clear()
}

// Trim, remove control characters (keeping newlines only where allowed) and cap the length.
function clean(value, max, { multiline = false } = {}) {
  if (typeof value !== 'string') return ''
  /* eslint-disable no-control-regex -- stripping control characters is the point */
  const stripped = multiline
    ? value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '')
    : value.replace(/[\u0000-\u001F\u007F]/g, ' ')
  /* eslint-enable no-control-regex */
  return stripped.trim().slice(0, max)
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  const first = (Array.isArray(fwd) ? fwd[0] : fwd || '').split(',')[0].trim()
  return first || req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
}

async function readBody(req) {
  // Vercel's Node runtime parses JSON into req.body (and throws on malformed JSON).
  let body
  try {
    body = req.body
  } catch {
    return null
  }
  if (body && typeof body === 'object' && !Buffer.isBuffer(body)) return body
  let raw = typeof body === 'string' ? body : Buffer.isBuffer(body) ? body.toString('utf8') : ''
  if (!raw && typeof req[Symbol.asyncIterator] === 'function') {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > 20_000) return null
      chunks.push(chunk)
    }
    raw = Buffer.concat(chunks).toString('utf8')
  }
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function send(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.statusCode = status
  res.end(JSON.stringify(payload))
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { ok: false, reason: 'method-not-allowed' })
  }

  if (!isAllowedOrigin(req.headers.origin)) return send(res, 403, { ok: false, reason: 'forbidden' })

  const contentType = String(req.headers['content-type'] || '')
  if (!contentType.toLowerCase().startsWith('application/json')) {
    return send(res, 415, { ok: false, reason: 'json-only' })
  }

  const token = process.env.SANITY_WRITE_TOKEN
  if (!token) return send(res, 503, { ok: false, reason: 'not-configured' })

  if (rateLimited(clientIp(req))) return send(res, 429, { ok: false, reason: 'rate-limited' })

  const body = await readBody(req)
  if (!body) return send(res, 400, { ok: false, reason: 'bad-request' })

  // Honeypot: a hidden field real visitors never see. Bots that fill it get a fake success and nothing is saved.
  if (typeof body.company === 'string' && body.company.trim() !== '') return send(res, 200, { ok: true })

  const elapsed = Number(body.elapsedMs)
  if (!Number.isFinite(elapsed) || elapsed < MIN_ELAPSED_MS) return send(res, 400, { ok: false, reason: 'too-fast' })

  const lead = {
    name: clean(body.name, LIMITS.name),
    phone: clean(body.phone, LIMITS.phone),
    email: clean(body.email, LIMITS.email),
    destination: clean(body.destination, LIMITS.destination),
    service: clean(body.service, LIMITS.service),
    message: clean(body.message, LIMITS.message, { multiline: true }),
    sourcePage: clean(body.sourcePage, LIMITS.sourcePage),
  }

  if (!lead.name || !lead.phone) return send(res, 400, { ok: false, reason: 'missing-fields' })
  const digits = lead.phone.replace(/\D/g, '')
  if (!/^\+?[\d\s-]+$/.test(lead.phone) || digits.length < 7 || digits.length > 15) {
    return send(res, 400, { ok: false, reason: 'invalid-phone' })
  }
  if (!lead.sourcePage.startsWith('/')) lead.sourcePage = ''

  const doc = {
    _id: `leads.${randomUUID()}`, // the "leads." prefix makes the document private (needs a token to read)
    _type: 'lead',
    ...lead,
    status: 'new',
    createdAt: new Date().toISOString(),
  }

  try {
    const response = await fetch(MUTATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ mutations: [{ create: doc }] }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) {
      console.error('lead: Sanity mutate failed with status', response.status)
      return send(res, 502, { ok: false, reason: 'save-failed' })
    }
  } catch (err) {
    console.error('lead: Sanity mutate error', err?.name || 'error')
    return send(res, 502, { ok: false, reason: 'save-failed' })
  }

  return send(res, 200, { ok: true })
}
