// 2027 intake calendar for /study-abroad-intakes-2027, edited in Sanity ("Intakes 2027") and saved to
// intakes.generated.json by scripts/fetch-content.mjs. Status is written from the point of view of `updated`
// — review it every 2–3 months. Windows are typical; exact deadlines vary by university and course.
import page from './intakes.generated.json'
import { INTAKES_PATH, intakesLd as buildIntakesLd } from '../structuredData.js'

export { INTAKES_PATH }
export const INTAKES_PAGE = page
export const UPDATED = page.updated

export const OPEN = 'open'
export const CLOSING = 'closing'
export const CLOSED = 'closed'
export const STATUS_LABEL = {
  [OPEN]: page.statusLabels.open || 'Open — apply now',
  [CLOSING]: page.statusLabels.closing || 'Closing soon',
  [CLOSED]: page.statusLabels.closed || 'Mostly closed',
}

export const countries = page.countries
export const nowActions = page.nowActions
export const septemberPlan = page.septemberPlan
export const intakeFaqs = page.intakeFaqs

export const INTAKES_META = {
  title: page.metaTitle,
  description: page.metaDescription,
}

export const intakesLd = () => buildIntakesLd(intakeFaqs)
