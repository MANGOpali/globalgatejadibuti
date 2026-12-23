// Videos are added in Sanity Studio (paste the YouTube link); refreshed on every build.
// Links like youtube.com/shorts/… are vertical Shorts and are shown in their own row.
import videos from './videos.generated.json'

export { videos }
export const longVideos = videos.filter(v => !v.short)
export const shorts = videos.filter(v => v.short)

// Shorts for a destination / service page: those whose category is ticked in that page's "Video categories" in Sanity
export const shortsForPage = (page) => {
  const topics = page?.videoCategories || []
  return shorts.filter(v => topics.includes(v.category))
}
