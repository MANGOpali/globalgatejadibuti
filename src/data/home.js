// Home page sections (order, on/off and text) and reviews are edited in Sanity ("Home page", "Reviews");
// scripts/fetch-content.mjs saves them to home.generated.json on every build.
import home from './home.generated.json'

// in page order, without the ones switched off
export const homeSections = home.sections.filter(s => s.enabled !== false)
export const reviews = home.reviews
