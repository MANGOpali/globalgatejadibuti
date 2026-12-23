// 2027 intake calendar for /study-abroad-intakes-2027.
// Status is written from the point of view of UPDATED — review it every 2–3 months and change UPDATED.
// Windows are typical; exact deadlines vary by university and course.
import { SITE_URL } from './site.js'

export const UPDATED = 'December 2026'

export const OPEN = 'open'
export const CLOSING = 'closing'
export const CLOSED = 'closed'
export const STATUS_LABEL = { [OPEN]: 'Open — apply now', [CLOSING]: 'Closing soon', [CLOSED]: 'Mostly closed' }

export const countries = [
  {
    country: 'United Kingdom', flag: 'gb', slug: 'study-in-uk-from-nepal',
    intakes: [
      { name: 'January 2027', status: CLOSED, note: 'Courses start in a few weeks — only if you already hold an offer and CAS.' },
      { name: 'May 2027', status: CLOSING, note: 'Limited courses. Apply by February–March 2027.' },
      { name: 'September 2027', status: OPEN, note: 'Main intake, widest choice and most scholarships. Apply December 2026 – June 2027.' },
    ],
    visa: 'Student visa: apply after you receive your CAS, up to 6 months before the course starts. Many universities run a Pre-CAS interview first.',
  },
  {
    country: 'Australia', flag: 'au', slug: 'study-in-australia-from-nepal',
    intakes: [
      { name: 'February 2027', status: CLOSING, note: 'Only realistic if you already have an offer — the CoE and visa still take weeks.' },
      { name: 'July 2027', status: OPEN, note: 'Second main intake. Apply by March–April 2027.' },
      { name: 'November 2027', status: OPEN, note: 'Selected universities and colleges only.' },
    ],
    visa: 'Subclass 500 visa: lodged after your CoE, with Genuine Student (GS) answers and proof of funds.',
  },
  {
    country: 'Canada', flag: 'ca', slug: 'study-in-canada-from-nepal',
    intakes: [
      { name: 'January 2027', status: CLOSED, note: 'Applications have closed for almost all colleges and universities.' },
      { name: 'May 2027', status: CLOSING, note: 'Small intake, mostly colleges.' },
      { name: 'September 2027', status: OPEN, note: 'Main intake. Popular programs fill early — apply by January–March 2027.' },
    ],
    visa: 'Study permit: most students need a Provincial Attestation Letter (PAL) and seats are capped, so early applications matter.',
  },
  {
    country: 'United States', flag: 'us', slug: 'study-in-usa-from-nepal',
    intakes: [
      { name: 'Spring (January) 2027', status: CLOSED, note: 'Deadlines have passed for most universities.' },
      { name: 'Fall (August) 2027', status: OPEN, note: 'Main intake. Many deadlines fall between December 2026 and February 2027.' },
    ],
    visa: 'F-1 visa: get your I-20, pay the SEVIS fee, then book your interview at the US Embassy in Kathmandu — slots fill fast.',
  },
  {
    country: 'New Zealand', flag: 'nz', slug: 'study-in-new-zealand-from-nepal',
    intakes: [
      { name: 'February 2027', status: CLOSING, note: 'Only if your offer is already in hand.' },
      { name: 'July 2027', status: OPEN, note: 'Apply by March–April 2027.' },
    ],
    visa: 'Student visa: apply after your offer of place; allow about 4–8 weeks for a decision.',
  },
  {
    country: 'Japan', flag: 'jp', slug: 'study-in-japan-from-nepal',
    intakes: [
      { name: 'April 2027', status: CLOSED, note: 'Language-school applications closed around October–November 2026.' },
      { name: 'July 2027', status: CLOSING, note: 'Some schools only. Apply by about February–March 2027.' },
      { name: 'October 2027', status: OPEN, note: 'Second main intake. Apply by about April–May 2027 — start Japanese classes now.' },
    ],
    visa: 'Your school applies for your Certificate of Eligibility (COE) in Japan; you then get the visa at the Embassy of Japan in Kathmandu.',
  },
  {
    country: 'South Korea', flag: 'kr', slug: 'study-in-south-korea-from-nepal',
    intakes: [
      { name: 'March 2027', status: CLOSING, note: 'Degree deadlines have mostly passed; some language programs may still have seats.' },
      { name: 'June 2027', status: OPEN, note: 'Korean language programs (D-4). Apply by about March 2027.' },
      { name: 'September 2027', status: OPEN, note: 'Degrees (D-2) and language programs (D-4). Apply by about May–June 2027.' },
    ],
    visa: 'D-4 visa for Korean language courses, D-2 for degrees — applied for at the Korean Embassy in Kathmandu after admission.',
  },
]

export const nowActions = [
  { title: 'Aiming for September 2027?', desc: 'UK, Canada and USA: shortlist courses and start applications now. The best courses and scholarships go first.' },
  { title: 'Aiming for July 2027?', desc: 'Australia and New Zealand: have your documents ready and apply by March 2027.' },
  { title: 'Japan or Korea?', desc: 'Start language classes now and apply for the October 2027 (Japan) or September 2027 (Korea) intake.' },
  { title: 'Book IELTS or PTE early', desc: 'Most offers need your score before the CAS or CoE. Aim to have it by February–March 2027.' },
]

export const septemberPlan = [
  'Dec–Feb: free counselling, shortlist universities, prepare for IELTS or PTE',
  'Feb–May: apply and receive offers — conditional offers can come before your English score',
  'May–Jul: accept your offer, pay the deposit, sit the Pre-CAS interview and get your CAS',
  'Jun–Aug: apply for the student visa, then book flights and accommodation',
  'September: fly out and start your course',
]

export const intakeFaqs = [
  { q: 'Which is the main intake for Nepali students?', a: 'September is the main intake for the UK, Canada and the USA. Australia’s main intakes are February and July. Japan’s are April and October, and Korea’s are March and September.' },
  { q: 'Is it too late to apply for 2027?', a: 'No. September 2027 (UK, Canada, USA), July 2027 (Australia, New Zealand), October 2027 (Japan) and June or September 2027 (Korea) are all open. Earlier applications get more course choice and scholarship chances.' },
  { q: 'How early should I start?', a: 'Start 8–10 months before your intake for the UK, Canada and the USA, and about 6 months before for Australia, New Zealand, Japan and Korea. Your IELTS or PTE preparation usually takes the longest.' },
  { q: 'Can I apply before I have my IELTS or PTE score?', a: 'Often yes. Many universities give a conditional offer first. You need the final score before the CAS (UK) or CoE (Australia), so book the test early.' },
  { q: 'How do I find the exact deadline for my course?', a: 'Deadlines differ by university and course. Message us on WhatsApp with your course and country, or visit our Jadibuti office, and we will check the current deadline for you.' },
]

export const INTAKES_PATH = '/study-abroad-intakes-2027'
export const INTAKES_META = {
  title: 'Study Abroad Intakes 2027 for Nepali Students | Global Gate',
  description: '2027 intake dates and application windows for the UK, Australia, Canada, USA, New Zealand, Japan and Korea — what is open now and when to apply from Nepal.',
}

export const intakesLd = () => ({
  'intakes-breadcrumb-ld': {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Intakes 2027', item: `${SITE_URL}${INTAKES_PATH}` },
    ],
  },
  'intakes-faq-ld': {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: intakeFaqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
})
