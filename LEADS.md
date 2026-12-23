# Leads: contact form → admin portal

Every message sent from the website's contact form now goes to **two places at once**:

1. **Email**, via EmailJS from the browser (as before, `VITE_EMAILJS_*` env vars).
2. **The admin portal (Sanity Studio → Leads)**: the browser POSTs to `/api/lead`
   (`api/lead.js`, a Vercel serverless function), which saves a private `lead` document in Sanity.

The two are independent. The visitor sees "Message received!" if **either** one works, and sees the
error message only if **both** fail. The GA4 `generate_lead` event still fires on success.

## How it works

```
Contact.jsx ──EmailJS──────────────────────────────▶ inbox email
     └──POST /api/lead──▶ api/lead.js ──Sanity mutate API (token)──▶ document "leads.<uuid>" (_type "lead")
                                                                      └──▶ Studio → Leads inbox
```

- Document ID `leads.<uuid>`: an ID with a dot is **private**. The `production` dataset is public, but
  private documents can only be read with a token or by a logged-in Studio user.
- Saved fields: `name`, `phone`, `email`, `destination`, `service`, `message`, `sourcePage` (the page the form
  was sent from), `status` (`new`), `createdAt`. Staff then fill in `status`, `notes` and `assignedTo` in the Studio.
- `vercel.json`'s `.html` rewrite skips `/api/...` so the function is reachable.

## Setup (one time, site owner)

1. Go to <https://www.sanity.io/manage> → project **ma4cwx8o** → **API** → **Tokens** → **Add API token**.
   Name it `website-leads`, permission **Editor**. Copy the token (it is shown once).
2. Vercel → project **globalgatejadibuti** → **Settings → Environment Variables** → add
   `SANITY_WRITE_TOKEN` = the token, for **Production** and **Preview**. Do **not** prefix it with `VITE_`
   (that would put the secret into the public JavaScript).
3. **Redeploy** (Deployments → latest → Redeploy) so the function picks up the variable.
4. Send a test message from the live contact form and check it appears in Studio → Leads.

Until the token is set, `/api/lead` answers `503 {ok:false, reason:"not-configured"}` and the form keeps
working through EmailJS only.

## Check that leads are private

This unauthenticated query must return an empty `result: []`, even when leads exist:

```
curl -s "https://ma4cwx8o.api.sanity.io/v2025-01-01/data/query/production?query=*%5B_type%3D%3D%22lead%22%5D"
```

If it ever returns leads, a document was created without the `leads.` ID prefix: fix the code and delete
that document.

## Spam protection (in `api/lead.js`)

| Check | What happens |
| --- | --- |
| `Origin` must be the website (www/apex), a `globalgatejadibuti*.vercel.app` preview, or `http://localhost` | otherwise `403` |
| JSON `POST` only | otherwise `405` / `415` |
| Honeypot: hidden `company` field must be empty | if filled: fake `200 {ok:true}`, **nothing saved** (bots get no signal) |
| Form must be open ≥ 3 s before sending (`elapsedMs` from the browser) | otherwise `400 too-fast` |
| Max 5 submissions per IP per 10 minutes | otherwise `429` (in-memory, per function instance: best effort) |
| Name and phone required; phone may contain only digits, `+` (at the start), spaces and dashes, 7–15 digits | otherwise `400` |
| Every field is trimmed, control characters removed and length-capped; unknown fields are dropped | |

Errors never include the token or Sanity's error details.

## Test locally

```
node scripts/test-lead-api.mjs
```

Runs the handler with mocked requests and a mocked `fetch`: no token and no network needed, nothing is written to Sanity.
