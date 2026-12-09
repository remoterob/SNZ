// Clubs throughout NZ — find a spearfishing / freediving club on the map, by
// region, by what it offers, or by distance from you. Grew out of the
// Grassroots Spearo page (migration 045); richer profile fields are migration 049.
// ?club=<slug> selects a club on the map (old /grassroots?club= links redirect here).
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import ClubMap from '../components/ClubMap'
import ClubsShell, { SNZ_BLUE, SNZ_DARK, COMING_SOON } from '../components/ClubsShell'
import { AffiliationBadge, ClubAvatar, ClubLinks, OfferChips } from '../components/ClubBits'
import { NZ_REGIONS, loadGrassrootsPublic, youtubeThumb } from '../lib/grassroots'
import { CLUB_OFFERS, clubVideos, fmtKm, locationLabel, matchesClub, sortClubs } from '../lib/clubs'

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

function ClubSummary({ club, videos, km, onClose }) {
  const first = videos[0]
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-start gap-3 p-4 border-b border-gray-100">
        <ClubAvatar club={club} />
        <div className="flex-1 min-w-0">
          <h3 className="font-black text-gray-900 leading-tight">{club.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {[locationLabel(club), km != null && `${fmtKm(km)} away`].filter(Boolean).join(' · ')}
          </p>
          <div className="mt-1.5"><AffiliationBadge club={club} /></div>
        </div>
        <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-700 text-xl leading-none px-1">×</button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {first && (
          <Link to={`/clubs/${club.slug}`} className="block group">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
              <img src={youtubeThumb(first.youtube_id)} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center text-lg">▶</span>
              </span>
            </div>
            <p className="text-sm font-bold text-gray-900 mt-2 leading-snug">{first.title}</p>
            {videos.length > 1 && <p className="text-xs text-gray-500">+{videos.length - 1} more video{videos.length > 2 ? 's' : ''}</p>}
          </Link>
        )}

        <OfferChips offers={club.offers} max={6} />

        {club.about
          ? <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line line-clamp-5">{club.about}</p>
          : <p className="text-sm text-gray-400">Full profile coming soon. In the meantime, get in touch with the club directly.</p>}

        <ClubLinks club={club} extra={false} />

        {!first && club.episode_coming_soon && (
          <p className="text-sm font-bold rounded-lg p-3 bg-amber-50 text-amber-800">
            🎬 Grassroots video coming soon.
          </p>
        )}

        <Link to={`/clubs/${club.slug}`}
          className="block text-center w-full py-2.5 rounded-xl font-black text-sm text-white" style={{ background: SNZ_DARK }}>
          View full club profile →
        </Link>
      </div>
    </div>
  )
}

function ResultRow({ club, km, hasVideo, comingSoon, selected, onSelect }) {
  return (
    <li>
      <button onClick={() => onSelect(club.id)}
        className={`w-full text-left px-4 py-3 flex items-start gap-3 ${selected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
        <ClubAvatar club={club} size="sm" />
        <span className="flex-1 min-w-0">
          <span className="block font-bold text-sm text-gray-900">{club.name}</span>
          <span className="block text-xs text-gray-500">
            {[locationLabel(club) || 'Location to come', km != null && fmtKm(km)].filter(Boolean).join(' · ')}
          </span>
          {club.offers?.length > 0 && <span className="block mt-1.5"><OfferChips offers={club.offers} max={3} size="xs" /></span>}
        </span>
        {hasVideo && <span className="text-xs font-bold whitespace-nowrap" style={{ color: SNZ_BLUE }}>▶ Video</span>}
        {comingSoon && <span className="text-xs font-bold whitespace-nowrap" style={{ color: COMING_SOON }}>🎬 Video coming soon</span>}
      </button>
    </li>
  )
}

export default function ClubsPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [q, setQ] = useState('')
  const [region, setRegion] = useState('')
  const [offers, setOffers] = useState([])
  const [origin, setOrigin] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locError, setLocError] = useState(null)
  const finderRef = useRef(null)

  useEffect(() => {
    loadGrassrootsPublic().then(setData).catch(e => setError(e.message || 'Could not load clubs'))
  }, [])

  const clubs = data?.clubs || []
  const episodes = data?.episodes || []
  const episodesByClub = useMemo(() => {
    const m = new Map()
    for (const e of episodes) {
      if (!m.has(e.club_id)) m.set(e.club_id, [])
      m.get(e.club_id).push(e)
    }
    return m
  }, [episodes])
  const videosByClub = useMemo(
    () => new Map(clubs.map(c => [c.id, clubVideos(c, episodesByClub.get(c.id) || [])])),
    [clubs, episodesByClub]
  )
  const videoClubIds = useMemo(
    () => new Set(clubs.filter(c => videosByClub.get(c.id)?.length).map(c => c.id)),
    [clubs, videosByClub]
  )
  const comingSoonIds = useMemo(
    () => new Set(clubs.filter(c => c.episode_coming_soon && !videoClubIds.has(c.id)).map(c => c.id)),
    [clubs, videoClubIds]
  )
  const clubById = useMemo(() => new Map(clubs.map(c => [c.id, c])), [clubs])

  const regionsInUse = useMemo(() => NZ_REGIONS.filter(r => clubs.some(c => c.region === r)), [clubs])
  // Offer tags actually used by at least one club, in the standard order, then any extras.
  const offersInUse = useMemo(() => {
    const used = new Set(clubs.flatMap(c => c.offers || []))
    return [...CLUB_OFFERS.filter(o => used.has(o)), ...[...used].filter(o => !CLUB_OFFERS.includes(o)).sort()]
  }, [clubs])

  const filtered = useMemo(() => clubs.filter(c => matchesClub(c, { q, region, offers })), [clubs, q, region, offers])
  const results = useMemo(() => sortClubs(filtered, origin), [filtered, origin])
  const kmById = useMemo(() => new Map(results.map(r => [r.club.id, r.km])), [results])
  const filtersOn = q || region || offers.length

  const selectedSlug = params.get('club')
  const selected = clubs.find(c => c.slug === selectedSlug) || null
  const select = (id) => {
    const c = clubById.get(id)
    const next = new URLSearchParams(params)
    if (c) next.set('club', c.slug); else next.delete('club')
    setParams(next, { replace: true })
  }
  const toggleOffer = (o) => setOffers(xs => xs.includes(o) ? xs.filter(x => x !== o) : [...xs, o])
  const clearFilters = () => { setQ(''); setRegion(''); setOffers([]) }
  const scrollToFinder = () => finderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const nearMe = () => {
    if (!navigator.geolocation) { setLocError("Your browser can't share its location."); return }
    setLocating(true); setLocError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOrigin({ latitude: pos.coords.latitude, longitude: pos.coords.longitude })
        setLocating(false)
        scrollToFinder()
      },
      () => { setLocating(false); setLocError("Couldn't get your location. Try picking a region instead.") },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    )
  }

  const panel = selected && (
    <ClubSummary club={selected} videos={videosByClub.get(selected.id) || []}
      km={kmById.get(selected.id) ?? null} onClose={() => select(null)} />
  )

  const resultList = (
    <ul className="divide-y divide-gray-100">
      {results.length === 0 && (
        <li className="p-5 text-sm text-gray-400">
          No clubs match. <button onClick={clearFilters} className="font-bold" style={{ color: SNZ_BLUE }}>Clear filters</button>
        </li>
      )}
      {results.map(({ club, km }) => (
        <ResultRow key={club.id} club={club} km={km}
          hasVideo={videoClubIds.has(club.id)} comingSoon={comingSoonIds.has(club.id)}
          selected={club.id === selected?.id} onSelect={select} />
      ))}
    </ul>
  )

  return (
    <ClubsShell wide>
      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${SNZ_DARK} 0%, ${SNZ_BLUE} 100%)` }}
        className="rounded-2xl px-6 py-10 sm:py-14 text-center">
        <p className="text-blue-200 text-xs font-bold tracking-widest uppercase mb-3">Spearfishing New Zealand</p>
        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight mb-4">Clubs throughout NZ</h1>
        <p className="text-blue-100 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
          Find your people. Whether you're new to spearfishing, just moved town or planning a dive trip, see
          who's diving near you, what each club is about and how to get involved.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={nearMe} disabled={locating}
            className="px-5 py-2.5 rounded-xl font-black text-sm bg-white hover:opacity-90 disabled:opacity-70" style={{ color: SNZ_DARK }}>
            {locating ? 'Finding you…' : '📍 Find clubs near me'}
          </button>
          <button onClick={scrollToFinder}
            className="px-5 py-2.5 rounded-xl font-black text-sm text-white bg-white/15 border border-white/30 hover:bg-white/25">
            Browse the map
          </button>
        </div>
        {data && (
          <p className="text-blue-200 text-xs mt-5">
            {clubs.length} clubs · {regionsInUse.length} regions · {videoClubIds.size} with videos
          </p>
        )}
      </div>

      {/* Grassroots, briefly */}
      <section className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex items-center gap-4">
        <img src="/grassroots/grassroots-spearo-logo.jpg" alt="Grassroots Spearo"
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-contain bg-white border border-gray-100 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-black uppercase tracking-wider text-green-700">Grassroots Spearo · road trip complete</p>
          <p className="text-sm text-gray-600 leading-relaxed mt-1">
            Our 2026 road trip visited 15 clubs around the country to film the people who run them and dive with them.
            Look for the ▶ pins, or{' '}
            <a href="#episodes" className="font-bold" style={{ color: SNZ_BLUE }}>watch the episodes</a>.
          </p>
        </div>
      </section>

      {/* Finder */}
      <section ref={finderRef} className="bg-white border border-gray-200 rounded-2xl overflow-hidden scroll-mt-4">
        <div className="p-4 sm:p-5 border-b border-gray-100 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-black text-gray-900 text-lg mr-auto">Find a club</h2>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search club or town"
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm w-full sm:w-56" aria-label="Search clubs" />
            <select value={region} onChange={e => setRegion(e.target.value)}
              className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm" aria-label="Filter by region">
              <option value="">All regions</option>
              {regionsInUse.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            {origin
              ? <button onClick={() => setOrigin(null)}
                  className="px-3 py-1.5 rounded-lg text-sm font-bold border border-green-200 bg-green-50 text-green-800">
                  📍 Nearest first ×
                </button>
              : <button onClick={nearMe} disabled={locating}
                  className="px-3 py-1.5 rounded-lg text-sm font-bold border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-60">
                  {locating ? 'Locating…' : '📍 Near me'}
                </button>}
          </div>
          {offersInUse.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-1">Offers</span>
              {offersInUse.map(o => (
                <button key={o} onClick={() => toggleOffer(o)} aria-pressed={offers.includes(o)}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${offers.includes(o) ? 'text-white border-transparent' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                  style={offers.includes(o) ? { background: SNZ_BLUE } : undefined}>
                  {o}
                </button>
              ))}
            </div>
          )}
          {locError && <p className="text-xs text-red-600">{locError}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 sm:px-5 py-2 text-xs text-gray-500 border-b border-gray-100">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: SNZ_BLUE }} /> Has video</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: COMING_SOON }} /> Video coming soon</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-slate-500" /> Club</span>
          <span className="ml-auto">
            {filtered.length} of {clubs.length} club{clubs.length === 1 ? '' : 's'}
            {filtersOn ? <> · <button onClick={clearFilters} className="font-bold" style={{ color: SNZ_BLUE }}>clear</button></> : null}
          </span>
        </div>

        {error && <p className="p-5 text-sm text-red-600">{error}</p>}
        {!data && !error && <p className="p-5 text-sm text-gray-400">Loading clubs…</p>}

        {data && (
          <>
            <div className="lg:grid lg:grid-cols-[1fr_380px]">
              <ClubMap
                clubs={filtered}
                episodeClubIds={videoClubIds}
                comingSoonIds={comingSoonIds}
                selectedId={selected?.id}
                onSelect={select}
                origin={origin}
                className="h-[55vh] lg:h-[640px] w-full"
              />
              {/* Desktop side panel: selected club, else the results list */}
              <aside className="hidden lg:block border-l border-gray-100 h-[640px] overflow-y-auto">
                {panel || resultList}
              </aside>
            </div>
            {/* Mobile results list under the map */}
            <div className="lg:hidden border-t border-gray-100">{resultList}</div>
          </>
        )}
      </section>

      {/* Mobile bottom sheet */}
      {selected && (
        <div className="lg:hidden fixed inset-0 z-[1000] flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/30" onClick={() => select(null)} />
          <div className="relative bg-white rounded-t-2xl max-h-[82vh] flex flex-col shadow-2xl">
            <div className="mx-auto mt-2 w-10 h-1 rounded-full bg-gray-300" />
            {panel}
          </div>
        </div>
      )}

      {/* Episodes */}
      <section id="episodes" className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 scroll-mt-4">
        <div className="flex items-center gap-3">
          <img src="/grassroots/grassroots-spearo-logo.jpg" alt="" className="w-10 h-10 rounded-full object-contain border border-gray-100" />
          <div>
            <h2 className="font-black text-gray-900 text-lg leading-tight">Grassroots Spearo episodes</h2>
            <p className="text-xs text-gray-500">One club per episode: the people, the water and why it matters.</p>
          </div>
        </div>
        {episodes.length === 0
          ? <p className="text-sm text-gray-400 mt-3">Episodes will appear here as they're published.</p>
          : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {episodes.map(e => {
                const club = clubById.get(e.club_id)
                return (
                  <button key={e.id} onClick={() => club && navigate(`/clubs/${club.slug}`)} className="text-left group">
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                      <img src={youtubeThumb(e.youtube_video_id)} alt="" loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition" />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center text-lg">▶</span>
                      </span>
                    </div>
                    <p className="text-sm font-bold text-gray-900 mt-2 leading-snug">{e.title}</p>
                    <p className="text-xs text-gray-500">{[club?.name, fmtDate(e.published_at)].filter(Boolean).join(' · ')}</p>
                  </button>
                )
              })}
            </div>
          )}
      </section>

      {/* CTA */}
      <section className="rounded-2xl p-6 sm:p-8 text-center border-2 border-dashed border-blue-200 bg-blue-50/50">
        <h2 className="font-black text-gray-900 text-xl">Run a club?</h2>
        <p className="text-sm text-gray-600 mt-2 max-w-xl mx-auto leading-relaxed">
          Get your club listed, or help us fill in your profile: what you offer, when you dive, how to join,
          and any videos of your crew in the water.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button onClick={() => navigate('/clubs/update')}
            className="px-5 py-2.5 rounded-xl font-black text-sm text-white" style={{ background: SNZ_BLUE }}>
            List or update your club →
          </button>
          <button onClick={() => navigate('/grassroots/101')}
            className="px-5 py-2.5 rounded-xl font-black text-sm bg-white border border-gray-300 text-gray-700">
            Film your own club video
          </button>
        </div>
      </section>
    </ClubsShell>
  )
}
