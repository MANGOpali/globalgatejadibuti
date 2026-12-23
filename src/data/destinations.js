// Destination pages are edited in Sanity ("Destinations"); scripts/fetch-content.mjs saves them to
// destinations.generated.json on every build (in their Sanity order).
import destinations from './destinations.generated.json'

export { destinations }
export const getDestinationBySlug = (slug) => destinations.find(d => d.slug === slug)
