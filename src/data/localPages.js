// Area pages are edited in Sanity ("Area pages"); scripts/fetch-content.mjs saves them to
// localPages.generated.json on every build. The office card reads the contact details from site settings.
import localPages from './localPages.generated.json'

export { localPages }
export const getLocalPageBySlug = (slug) => localPages.find(p => p.slug === slug)
