// A club's full public profile: who they are, what they offer, when they dive,
// how to join, videos (Grassroots episodes + the club's own) and links.
// /clubs/:slug — shareable. Data: clubs + grassroots_episodes (migrations 045, 049).
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ClubMap from '../components/ClubMap'
import ClubsShell, { SNZ_BLUE, SNZ_DARK } from '../components/ClubsShell'
import { AffiliationBadge, ClubAvatar, ClubLinks, OfferChips } from '../components/ClubBits'
import { loadGrassrootsPublic, youtubeEmbed, youtubeThumb } from '../lib/grassroots'
import { clubVideos, distanceKm, fmtKm, locationLabel } from '../lib/clubs'

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

function Card({ title, children, className = '' }) {
  return (
    <section className={`bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 ${className}`}>
      {title && <h2 className="font-black text-gray-900 text-lg mb-3">{title}</h2>}
      {children}
    </section>
  )
}

function VideoPlayer({ videos }) {
  const [playing, setPlaying] = useState(videos[0]?.key)
  const current = videos.find(v => v.key === playing) || videos[0]
  if (!current) return null
  return (
    <div>
      <div className="aspect-video rounded-xl overflow-hidden bg-black">
        <iframe
          key={current.key}
          src={youtubeEmbed(current.youtube_id)}
          title={current.title}
          className="w-full h-full"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          // Site-wide Referrer-Policy is no-referrer; YouTube refuses embeds
          // without one (Error 153), so send just our origin here.
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <div className="mt-3">
        {current.kind === 'episode' && (
          <p className="text-[11px] font-black uppercase tracking-wider text-green-700">Grassroots Spearo episode</p>
        )}
        <p className="font-bold text-gray-900">{current.title}</p>
        {current.date && <p className="text-xs text-gray-400">{fmtDate(current.date)}</p>}
        {current.summary && <p className="text-sm text-gray-600 mt-1 leading-relaxed">{current.summary}</p>}
      </div>
      {videos.length > 1 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
          {videos.map(v => (
            <button key={v.key} onClick={() => setPlaying(v.key)} className="text-left group">
              <div className={`relative aspect-video rounded-lg overflow-hidden bg-gray-100 ${v.key === current.key ? 'ring-2 ring-offset-1' : ''}`}
                style={v.key === current.key ? { '--tw-ring-color': SNZ_BLUE } : undefined}>
                <img src={youtubeThumb(v.youtube_id)} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition" />
              </div>
              <p className={`text-xs mt-1 leading-snug ${v.key === current.key ? 'font-bold text-gray-900' : 'text-gray-600'}`}>{v.title}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ClubProfile() {
  const { slug } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    loadGrassrootsPublic().then(setData).catch(e => setError(e.message || 'Could not load the club'))
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [slug])

  const club = data?.clubs.find(c => c.slug === slug) || null
  const videos = useMemo(
    () => club ? clubVideos(club, data.episodes.filter(e => e.club_id === club.id)) : [],
    [club, data]
  )
  // A few other clubs nearby, for "also near here".
  const nearby = useMemo(() => {
    if (!club || club.latitude == null) return []
    return data.clubs
      .filter(c => c.id !== club.id && c.latitude != null)
      .map(c => ({ club: c, km: distanceKm(club, c) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 3)
  }, [club, data])

  useEffect(() => {
    if (club) document.title = `${club.name} · Clubs throughout NZ`
    return () => { document.title = 'Spearfishing NZ' }
  }, [club])

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: club.name, url })
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) }
    } catch { /* user cancelled */ }
  }

  if (error) return <ClubsShell><p className="text-sm text-red-600">{error}</p></ClubsShell>
  if (!data) return <ClubsShell><p className="text-sm text-gray-400">Loading club…</p></ClubsShell>
  if (!club) {
    return (
      <ClubsShell>
        <Card>
          <p className="text-gray-700">We couldn't find that club. It may have moved or changed its name.</p>
          <Link to="/clubs" className="inline-block mt-3 font-bold text-sm" style={{ color: SNZ_BLUE }}>← All clubs</Link>
        </Card>
      </ClubsShell>
    )
  }

  const hasPos = club.latitude != null && club.longitude != null
  const hasProfile = club.about || club.meets || club.joining || club.offers?.length

  return (
    <ClubsShell wide>
      <Link to={`/clubs?club=${club.slug}`} className="inline-block text-sm font-bold" style={{ color: SNZ_BLUE }}>← All clubs</Link>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${SNZ_DARK} 0%, ${SNZ_BLUE} 100%)` }}
        className="rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="bg-white rounded-2xl p-1 w-fit"><ClubAvatar club={club} size="lg" /></div>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">{club.name}</h1>
          <p className="text-blue-100 mt-1">
            {[locationLabel(club), club.founded_year && `Est. ${club.founded_year}`].filter(Boolean).join(' · ')}
          </p>
          <div className="mt-2 flex flex-wrap gap-2 items-center">
            <AffiliationBadge club={club} />
            {videos.some(v => v.kind === 'episode') && (
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                ▶ Grassroots episode
              </span>
            )}
          </div>
        </div>
        <button onClick={share}
          className="self-start sm:self-center px-4 py-2 rounded-xl font-bold text-sm text-white bg-white/15 border border-white/30 hover:bg-white/25">
          {copied ? 'Link copied ✓' : 'Share'}
        </button>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-5 items-start">
        {/* Main column */}
        <div className="space-y-5">
          {videos.length > 0 && <Card title="Watch"><VideoPlayer videos={videos} /></Card>}

          {club.about && (
            <Card title="Who we are">
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{club.about}</p>
            </Card>
          )}

          {club.meets && (
            <Card title="When and where we dive">
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{club.meets}</p>
            </Card>
          )}

          {club.joining && (
            <Card title="Joining the club">
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">{club.joining}</p>
            </Card>
          )}

          {!hasProfile && (
            <Card>
              <p className="text-sm text-gray-600 leading-relaxed">
                We're still putting this club's profile together. In the meantime, the best way to find out
                more is to get in touch with the club directly.
              </p>
              {club.episode_coming_soon && !videos.length && (
                <p className="text-sm font-bold rounded-lg p-3 mt-3 bg-amber-50 text-amber-800">🎬 Grassroots episode coming soon.</p>
              )}
            </Card>
          )}
        </div>

        {/* Side column */}
        <div className="space-y-5">
          <Card title="Get in touch">
            {(club.contact_email || club.website || club.facebook_url || club.instagram_url || club.links?.length)
              ? <ClubLinks club={club} />
              : <p className="text-sm text-gray-400">Contact details coming soon.</p>}
          </Card>

          {club.offers?.length > 0 && <Card title="What we offer"><OfferChips offers={club.offers} /></Card>}

          {hasPos && (
            <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <ClubMap clubs={[club]} episodeClubIds={new Set(videos.length ? [club.id] : [])}
                center={[club.latitude, club.longitude]} zoom={9} className="h-56 w-full" />
              <div className="p-4">
                <p className="text-sm font-bold text-gray-900">{locationLabel(club)}</p>
                {nearby.length > 0 && (
                  <>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-3 mb-1">Also nearby</p>
                    <ul className="space-y-1">
                      {nearby.map(({ club: c, km }) => (
                        <li key={c.id} className="text-sm flex justify-between gap-2">
                          <Link to={`/clubs/${c.slug}`} className="font-semibold truncate" style={{ color: SNZ_BLUE }}>{c.name}</Link>
                          <span className="text-xs text-gray-400 whitespace-nowrap">{fmtKm(km)}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </section>
          )}

          <div className="rounded-2xl p-4 border-2 border-dashed border-blue-200 bg-blue-50/50 text-sm text-gray-600">
            Part of {club.name}? Help us fill in or correct this profile.{' '}
            <Link to={`/clubs/update?club=${club.slug}`} className="font-bold" style={{ color: SNZ_BLUE }}>Send an update →</Link>
          </div>
        </div>
      </div>
    </ClubsShell>
  )
}
