// Sends lead actions to Google Analytics 4 so you can see which pages bring enquiries.
// In GA4 → Admin → Events, mark whatsapp_click, phone_click, email_click and generate_lead as "key events".
export function track(name, params = {}) {
  try { window.gtag?.('event', name, { page_path: window.location.pathname, ...params }) } catch { /* analytics blocked */ }
}

const RULES = [
  [/^tel:/i, 'phone_click'],
  [/^mailto:/i, 'email_click'],
  [/wa\.me|whatsapp\.com/i, 'whatsapp_click'],
  [/ggecaiinterview\.com/i, 'ai_interview_click'],
  [/maps\.google\.com\/\?cid|g\.page\/r\/|writereview/i, 'review_click'],
  [/google\.[^/]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/i, 'directions_click'],
]

// One listener for the whole site: any click on a WhatsApp / phone / email / AI-interview / map link is recorded.
export function trackLeadClicks() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]')
    if (!a) return
    const href = a.getAttribute('href')
    const rule = RULES.find(([re]) => re.test(href))
    if (rule) track(rule[1], { link_url: href.slice(0, 100), link_text: (a.textContent || '').trim().slice(0, 60) })
  }, { capture: true })
}
