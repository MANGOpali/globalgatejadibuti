// Service & class pages are edited in Sanity ("Services & classes"); scripts/fetch-content.mjs saves them to
// servicePages.generated.json on every build.
import servicePages from './servicePages.generated.json'

export { servicePages }
export const getServicePageBySlug = (slug) => servicePages.find(p => p.slug === slug)
