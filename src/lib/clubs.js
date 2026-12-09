// Pure helpers for "Clubs throughout NZ" (the club finder and club profiles).
// No Supabase import here so the logic can be unit tested in node.

// Tags an admin can tick for "What the club offers". Stored as text[] on
// clubs.offers (migration 049). Add to this list freely; old tags still display.
export const CLUB_OFFERS = [
  'Spearfishing',
  'Freediving',
  'Scuba',
  'Beginners welcome',
  'Training & courses',
  'Pool sessions',
  'Club dives & trips',
  'Boat diving',
  'Shore diving',
  'Competitions',
  'Juniors & youth',
  'Family friendly',
  'Social events',
  'Clubrooms',
  'Gear hire',
  'Conservation & clean-ups',
]

// Bare 11-char ID or any common YouTube URL shape → video ID (or null).
export function youtubeId(input) {
  const s = String(input || '').trim()
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s
  const m = s.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/)
  return m ? m[1] : null
}

export function normalizeUrl(href) {
  const s = String(href || '').trim()
  if (!s) return null
  return /^https?:\/\//i.test(s) ? s : `https://${s}`
}

// Split "a | b" on the first pipe.
function splitPipe(line) {
  const i = line.indexOf('|')
  return i === -1 ? [line.trim(), ''] : [line.slice(0, i).trim(), line.slice(i + 1).trim()]
}

// Admin textarea: one video per line, "YouTube link | optional title".
// Returns { videos, bad } where bad lists lines that weren't a YouTube link.
export function parseVideoLines(text) {
  const videos = [], bad = []
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const [link, title] = splitPipe(line)
    const id = youtubeId(link)
    if (!id) { bad.push(line); continue }
    if (videos.some(v => v.youtube_id === id)) continue
    videos.push({ youtube_id: id, title: title || '' })
  }
  return { videos, bad }
}

export const videosToLines = (videos) =>
  (Array.isArray(videos) ? videos : [])
    .map(v => `https://youtu.be/${v.youtube_id}${v.title ? ` | ${v.title}` : ''}`).join('\n')

// Admin textarea: one link per line, "Label | https://…". A bare URL is fine too.
export function parseLinkLines(text) {
  const links = [], bad = []
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    let [label, url] = splitPipe(line)
    if (!url) { url = label; label = '' }
    const href = normalizeUrl(url)
    if (!href || /\s/.test(href) || !/^https?:\/\/[^/]+\.[^/]+/i.test(href)) { bad.push(line); continue }
    links.push({ label: label || href.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''), url: href })
  }
  return { links, bad }
}

export const linksToLines = (links) =>
  (Array.isArray(links) ? links : []).map(l => `${l.label} | ${l.url}`).join('\n')

// Great-circle distance in km.
export function distanceKm(a, b) {
  if (!a || !b || a.latitude == null || b.latitude == null) return null
  const R = 6371
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLng = rad(b.longitude - a.longitude)
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export const locationLabel = (club) => [club?.town, club?.region].filter(Boolean).join(', ')

// Finder filter: free-text search over name / town / region, a region, and
// "offers all of these" tags.
export function matchesClub(club, { q = '', region = '', offers = [] } = {}) {
  if (region && club.region !== region) return false
  const tags = Array.isArray(club.offers) ? club.offers : []
  if (offers.length && !offers.every(o => tags.includes(o))) return false
  const needle = q.trim().toLowerCase()
  if (needle) {
    const hay = [club.name, club.town, club.region, ...tags].filter(Boolean).join(' ').toLowerCase()
    if (!needle.split(/\s+/).every(w => hay.includes(w))) return false
  }
  return true
}

// Sort by distance from `origin` when given, else by name.
export function sortClubs(clubs, origin) {
  const withD = clubs.map(c => ({ club: c, km: origin ? distanceKm(origin, c) : null }))
  withD.sort((x, y) => {
    if (origin) {
      if (x.km == null && y.km != null) return 1
      if (y.km == null && x.km != null) return -1
      if (x.km != null && y.km != null && x.km !== y.km) return x.km - y.km
    }
    return String(x.club.name).localeCompare(String(y.club.name))
  })
  return withD
}

export const fmtKm = (km) => km == null ? '' : km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString('en-NZ')} km`

// Everything watchable for a club: Grassroots episodes first, then the club's
// own videos (skipping any that duplicate an episode).
export function clubVideos(club, episodes = []) {
  const out = episodes.map(e => ({
    key: `ep-${e.id}`, youtube_id: e.youtube_video_id, title: e.title, summary: e.summary,
    date: e.published_at, kind: 'episode',
  }))
  const seen = new Set(out.map(v => v.youtube_id))
  for (const v of Array.isArray(club?.videos) ? club.videos : []) {
    if (!v?.youtube_id || seen.has(v.youtube_id)) continue
    seen.add(v.youtube_id)
    out.push({ key: `v-${v.youtube_id}`, youtube_id: v.youtube_id, title: v.title || `${club.name} video`, kind: 'club' })
  }
  return out
}
