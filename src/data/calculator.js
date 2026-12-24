// "How much money do I need?" calculator (/study-abroad-cost-calculator), edited in Sanity ("Cost calculator") and
// saved to calculator.generated.json by scripts/fetch-content.mjs. Amounts are in each country's own currency,
// copied from the official government page linked as sourceUrl. Review them every 3 months.
import page from './calculator.generated.json'
import { CALC_PATH, calculatorLd as buildCalculatorLd } from '../structuredData.js'

export { CALC_PATH }
export const CALC = page
export const CALC_META = { title: page.metaTitle, description: page.metaDescription }
export const calculatorLd = () => buildCalculatorLd(page)

// what the student has typed → the two totals (money to show, fees to pay); all amounts in the country's currency
export function estimate(country, { optionIndex = 0, tuition = 0, paid = 0, living = 0, travel = 0, years = 1 }) {
  const n = (v) => (Number.isFinite(v) && v > 0 ? v : 0)
  const funds = [{ label: 'First-year tuition still to pay', amount: Math.max(0, n(tuition) - n(paid)) }]
  if (country.livingFromSchool) funds.push({ label: 'Living costs (from your I-20)', amount: n(living) })
  else if (country.livingOptions.length) funds.push(country.livingOptions[Math.min(optionIndex, country.livingOptions.length - 1)])
  funds.push(...country.otherFunds)
  if (country.askTravel) funds.push({ label: 'Travel to and from the country', amount: n(travel) })

  const fees = [...country.fees]
  if (country.healthPerYear) fees.push({ label: `Health surcharge (${years} ${years === 1 ? 'year' : 'years'} × ${country.symbol}${country.healthPerYear.toLocaleString('en-US')})`, amount: country.healthPerYear * years })

  const sum = (list) => list.reduce((t, l) => t + l.amount, 0)
  return { funds, fees, fundsTotal: sum(funds), feesTotal: sum(fees), total: sum(funds) + sum(fees) }
}
