import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useMemberSession } from '../components/MemberAuthGate'
import CompCopilotFAB from './CompCopilotFAB'
import SponsorBar, { HostedBy } from '../components/SponsorBar'
import AGMOnlineCard from '../components/AGMOnlineCard'
import { AGM_ONLINE_PATH, AGM_START_CAVEAT } from '../lib/agm'

const SNZ_BLUE = '#2B6CB0'
const SNZ_DARK = '#1e3a5f'

// ── Sub-event definitions ────────────────────────────────────────────────────
const SUB_EVENTS = [
  {
    id: 'open',
    name: '2-Day Open Championship',
    emoji: '🏆',
    description: 'The flagship event of the SNZ Nationals. Two full days of spearfishing in pairs — six hours each day. The Open is the pinnacle of competitive spearfishing in Aotearoa. All scoring and placing is on a two-person team basis. No individual diving permitted.',
    format: 'Pairs · 2 days · 6 hrs/day · Standard SNZ scoring',
    prizes: 'Howe Cup (1st) · Dowling Cup (2nd) · Woolworths Cup (3rd) · Tomlin Trophy (Top NZ Team) · Carver Trophy (Most Meritorious Fish) · ISCO Cup (Largest Kingfish) · Russell George Trophy (Largest Snapper) · Milner Trophy (Most Species) · Lance Baker Trophy (1st Novice) · Plylite Cup (Top Club) · B Division Stewards Trophy (1st B Division) · Parent & Child Mug',
    eligibility: 'All active SNZ members. Both divers must be registered.',
    color: '#2B6CB0',
    bgColor: '#eff6ff',
    borderColor: '#bfdbfe',
  },
  {
    id: 'womens',
    name: "Women's Championship",
    emoji: '🌸',
    description: "Scored from the 2-Day Open Championship. Women's pairs compete in the Open and are also ranked in a dedicated Women's leaderboard within it — no separate event or entry. Eligibility is automatic when both divers are women.",
    format: 'Included with Open entry — scored from Open results · No additional fee',
    prizes: 'Eddie Davidson Cup (1st — NZ Women\'s Champion) · GHB Cup (2nd)',
    eligibility: 'Both divers must be women. Automatically applied from your member profiles.',
    autoQualify: true,
    color: '#db2777',
    bgColor: '#fdf2f8',
    borderColor: '#fbcfe8',
  },
  {
    id: 'juniors',
    name: 'Junior Championship',
    emoji: '🌟',
    description: 'A dedicated championship for our next generation of spearfishers. Run concurrently with the Open, this event offers a focused competitive environment with its own trophies and recognition.',
    format: 'Pairs · Standard SNZ scoring',
    prizes: 'Daves Sports Centre Plate (NZ Junior Champion) · Trail Cup (2nd) · Underwater Sports Trophy (3rd) · Mayor Island Trophy (1st U/16) · Lifou Trophy (1st Junior Woman) · McCoy & Thomas Trophy (Largest Fish) · Wilkinson Trophy (Most Meritorious Fish U/18) · Shields Family Trophy (1st U/10) · Committee\'s Choice Cup',
    eligibility: 'Under 18 years of age on the day of competition.',
    color: '#7c3aed',
    bgColor: '#faf5ff',
    borderColor: '#ddd6fe',
  },
  {
    id: 'photography',
    name: 'Snorkel Photography',
    emoji: '📸',
    description: 'Competitors swim in pairs and photograph as many eligible species as possible in up to four hours. Only the first 24 underwater exposures count (after an ID shot). A species list is published before the event.',
    format: 'Individual · Swim in pairs · Up to 4 hrs · Judged on species count',
    prizes: 'Rollie Cup (1st Most Species — NZ Champion Snorkel Photographer) · Bay of Islands Cup (2nd Most Species) · Nelson U/W Club Trophy (Best Photo) · Spence & Ross Cup (1st Junior Snorkel Photographer)',
    eligibility: 'All registered Nationals competitors. Competitors under 16 must swim with an adult.',
    color: '#0891b2',
    bgColor: '#ecfeff',
    borderColor: '#a5f3fc',
  },
  {
    id: 'finswim',
    name: 'Fin Swimming',
    emoji: '🐟',
    description: 'Test your speed and technique over a measured course. Fins only — no freestyle permitted. The distance is confirmed on the day of the race. A classic freediving discipline that rewards pure leg-power and technique.',
    format: 'Individual · Timed · Distance confirmed day of race · Fins only',
    prizes: 'Thornbury Cup (1st 200m) · NZ Swimfin Champion · NZ Swimfin Champion Team',
    eligibility: 'All registered Nationals competitors.',
    color: '#059669',
    bgColor: '#ecfdf5',
    borderColor: '#a7f3d0',
  },
  {
    id: 'silveroldie',
    name: 'Silver Oldie',
    emoji: '🥈',
    description: 'Scored from the Open Spearfishing Competition. If a team member is 50 years of age or over at the time of competition, they are eligible. That individual\'s team score is used as the basis. If both members are over 50, the award goes to both.',
    format: 'Included with Open entry — scored from Open results · No additional fee',
    prizes: 'Silver Oldie Trophy',
    eligibility: 'At least one diver aged 50+ on day of competition. Cannot compete in both Silver and Golden Oldie.',
    autoQualify: true,
    color: '#6b7280',
    bgColor: '#f9fafb',
    borderColor: '#e5e7eb',
  },
  {
    id: 'goldenoldie',
    name: '60+ Boat Comp',
    emoji: '🎖️',
    description: 'A dedicated boat competition for competitors aged 60 and over. Proving that experience beats youth — these competitors bring decades of knowledge and technique.',
    format: 'Boat comp · Competitors aged 60+',
    prizes: 'Golden Oldie Cup — Timbs & Davidson (60 years of age and over)',
    eligibility: 'At least one diver aged 60+ on day of competition.',
    color: '#d97706',
    bgColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  {
    id: 'superdiver',
    name: 'Super Diver',
    emoji: '⭐',
    description: 'The ultimate all-round test. Competitors must enter all three nominated events: Snorkel Photography, Fin Swimming, and the Open Championship (A division). Scored on placing in each — 1st = 3pts, 2nd = 2pts, 3rd = 1pt. In a draw, the highest team placing in the Open decides.',
    format: 'No additional fee — automatically eligible when entered in all three: Open + Photography + Fin Swim · Aggregate scoring on placings',
    prizes: 'Super Diver Trophy — NZ Spearfishing Superdiver (Highest aggregate in snorkel photography, fin swim and spearfishing)',
    eligibility: 'Must be entered in Open Championship, Snorkel Photography, and Fin Swimming.',
    autoQualify: true,
    color: '#b45309',
    bgColor: '#fefce8',
    borderColor: '#fef08a',
  },
]

// Divisions scored against a fish list (catch-based) — Women's and Silver
// Oldie share the Open's list rather than having their own, so they're left
// out of this selector (mirrors STANDARD_DIVS in NationalsAdmin.jsx).
const FISH_DIVS = [
  { id: 'open', label: '🏆 Open' },
  { id: 'juniors', label: '🌟 Juniors' },
  { id: 'goldenoldie', label: '🎖️ Golden Oldie' },
  { id: 'under23', label: '🎯 Under 23' },
]

function fmtEventDateRange(d) {
  if (!d?.start) return null
  const fmt = s => new Date(s + 'T12:00:00').toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
  if (!d.end) return fmt(d.start)
  const s = new Date(d.start + 'T12:00:00')
  const e = new Date(d.end + 'T12:00:00')
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear())
    return `${s.getDate()}–${e.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })}`
  return `${s.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' })} – ${e.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })}`
}

// Women's is a sub-division of the Open, so it shares the Open's dates.
const eventDatesFor = (nat, id) => nat?.event_dates?.[id === 'womens' ? 'open' : id]

// Resolve an event's live fee from the competition's category_fees — mirrors
// the resolution used at checkout (NationalsRegister.jsx) so displayed prices
// never drift from what a diver is actually charged.
function feeFor(nat, id) {
  const fees = nat?.category_fees?.[id]
  if (!fees) return null // no fee row set up yet — TBC
  const standard = fees.standard ?? 0
  const earlyBird = fees.early_bird ?? null
  const isEarlyBirdNow = nat?.early_bird_cutoff ? new Date() < new Date(nat.early_bird_cutoff) : false
  const current = isEarlyBirdNow && earlyBird != null ? earlyBird : standard
  return { standard, earlyBird, current, isEarlyBirdNow: isEarlyBirdNow && earlyBird != null }
}

// ── Nationals Public Page ────────────────────────────────────────────────────
export default function NationalsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAgmOnlineLink = location.pathname.replace(/\/$/, '') === AGM_ONLINE_PATH
  const { member, session } = useMemberSession()
  const [nationals, setNationals] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [fishLists, setFishLists] = useState({})
  const [fishDiv, setFishDiv] = useState('open')
  const [agmMeeting, setAgmMeeting] = useState(null)

  // The 2027 AGM runs during Nationals week — link straight to its motions
  // page once it's published on the Hub (falls back to the AGM list).
  useEffect(() => {
    supabase.from('agm_meetings').select('id, title, kind, status, meeting_date, virtual_enabled')
      .eq('kind', 'AGM')
      .in('status', ['published', 'open'])
      .gte('meeting_date', '2027-01-01')
      .lt('meeting_date', '2027-02-01')
      .order('meeting_date')
      .limit(1)
      .then(({ data }) => setAgmMeeting(data?.[0] || null))
  }, [])

  // Newsletter deep link (/nationals/agm-online): open the overview and
  // scroll to the online-attendance card once it has rendered.
  useEffect(() => {
    if (!isAgmOnlineLink || !agmMeeting) return
    setActiveTab('overview')
    const t = setTimeout(() => {
      document.getElementById('agm-online')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 150)
    return () => clearTimeout(t)
  }, [isAgmOnlineLink, agmMeeting])

  const goToAgmOnline = () => {
    setActiveTab('overview')
    setTimeout(() => document.getElementById('agm-online')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  useEffect(() => {
    supabase
      .from('competitions')
      .select('id, name, status, registration_cutoff, early_bird_cutoff, event_dates, category_fees, host_club_name, host_club_logo_url, sponsor1_url, sponsor2_url, sponsor3_url')
      .ilike('name', '%nationals%2027%')
      .maybeSingle()
      .then(({ data }) => {
        setNationals(data)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!nationals?.id) return
    supabase
      .from('comp_fish')
      .select('*')
      .eq('competition_id', nationals.id)
      .not('division', 'is', null)
      .order('sort_order')
      .then(({ data }) => {
        const lists = {}
        for (const d of FISH_DIVS) lists[d.id] = []
        for (const f of (data || [])) { if (lists[f.division]) lists[f.division].push(f) }
        setFishLists(lists)
      })
  }, [nationals?.id])

  return (
    <div className="min-h-screen" style={{ background: '#f8fafc' }}>
      {/* Header */}
      <div style={{ background: SNZ_DARK }} className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2 border-b border-blue-900">
        <div className="flex items-center gap-3 flex-shrink-0">
          <button onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition whitespace-nowrap">
            ← SNZ Hub
          </button>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={() => navigate('/nationals/admin')}
            className="text-xs font-bold text-white bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
            ⚙ Admin
          </button>
          {!session && (
            <button onClick={() => navigate('/membership/login')}
              className="flex items-center gap-1.5 text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${SNZ_DARK} 0%, ${SNZ_BLUE} 100%)` }} className="px-6 py-12 text-center">
        <p className="text-white/70 text-sm font-bold uppercase tracking-widest mb-2">Spearfishing New Zealand</p>
        <h1 className="text-4xl sm:text-5xl font-black text-white mb-3">National Championships</h1>
        <p className="text-white/80 text-lg mb-2">New Zealand's premier spearfishing event</p>
        <p className="text-white/60 text-sm mb-6">Tairua, Coromandel Peninsula · 19–24 January 2027</p>

        {/* Coming soon badge */}
        <div className="inline-flex items-center gap-2 bg-amber-400 text-amber-900 font-black text-sm px-4 py-2 rounded-full mb-6">
          📍 Tairua, Coromandel · 19–24 January 2027
        </div>

        {/* AGM + prize giving reminders — visible on every tab */}
        <div className="mb-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => setActiveTab('overview')}
            className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold text-sm px-4 py-2 rounded-full border border-white/30 transition">
            🗳️ SNZ AGM · 6pm Thu 21 Jan* · Tairua Rugby Club &amp; online
          </button>
          <button onClick={() => setActiveTab('overview')}
            className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold text-sm px-4 py-2 rounded-full border border-white/30 transition">
            🏆 Prize Giving & Dinner · Sat 23 Jan · Tairua Rugby Club
          </button>
          <p className="w-full text-center text-xs text-blue-100/80">* AGM start is {AGM_START_CAVEAT}.</p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          <button onClick={() => setActiveTab('events')}
            className="px-6 py-2.5 rounded-xl font-bold text-sm text-white border-2 border-white/40 hover:bg-white/10 transition">
            View Events
          </button>
          {nationals?.status === 'open' ? (
            <>
              <button onClick={() => navigate('/nationals/register')}
                className="px-6 py-2.5 rounded-xl text-sm font-black text-white border-2 border-white/40 hover:bg-white/10 transition">
                Register Team →
              </button>
              <button onClick={() => navigate('/nationals/register/individual')}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-white border-2 border-white/30 hover:bg-white/10 transition">
                Individual Entry →
              </button>
            </>
          ) : (
            <div className="px-6 py-2.5 rounded-xl text-sm font-black text-white/60 border-2 border-white/20 cursor-default">
              🔒 Registration Opens Soon
            </div>
          )}
        </div>
      </div>

      {/* Tab bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 overflow-x-auto">
        <div className="flex gap-1 max-w-3xl mx-auto">
          {[['overview','Overview'],['events','Events'],['fishlist','🐟 Fish List'],['register','Register'],['results','Results']].map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition ${activeTab===tab ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {label}
            </button>
          ))}
          <button onClick={() => navigate('/nationals/buddy-finder')}
            className="px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 border-transparent text-gray-500 hover:text-gray-700 transition">
            🤿 Buddy Finder
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">

        {/* Overview tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* AGM callout */}
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <span className="text-3xl flex-shrink-0">🗳️</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-amber-700 uppercase tracking-widest mb-1">SNZ Annual General Meeting</p>
                  <h2 className="text-xl font-black text-gray-900 mb-1">6pm, Thursday 21 January 2027</h2>
                  <p className="text-xs font-semibold text-amber-800 mb-2">Start time is {AGM_START_CAVEAT}.</p>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    <strong>Tairua Rugby Club</strong>, 2 Manaia Road, Tairua 3508.
                    All members are welcome — come along during Nationals week and have your say.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <a href="https://www.google.com/maps/search/?api=1&query=Tairua+Rugby+Club%2C+2+Manaia+Road%2C+Tairua+3508"
                      target="_blank" rel="noopener noreferrer"
                      className="text-xs font-bold px-3 py-1.5 rounded-lg border border-amber-300 text-amber-800 bg-white hover:bg-amber-100 transition">
                      📍 Map
                    </a>
                    <button onClick={() => navigate(agmMeeting ? `/agm/${agmMeeting.id}` : '/agm')}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg text-white transition"
                      style={{ background: SNZ_BLUE }}>
                      {agmMeeting?.status === 'open' ? '● Voting open — join the meeting →' : 'View AGM motions & meeting →'}
                    </button>
                    {agmMeeting && (
                      <button onClick={goToAgmOnline}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg border border-amber-300 text-amber-800 bg-white hover:bg-amber-100 transition">
                        🎥 Can't make it? Attend online
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Online AGM attendance (deep link: /nationals/agm-online) */}
            {agmMeeting && <AGMOnlineCard id="agm-online" meeting={agmMeeting} />}

            {/* Women's workshop callout */}
            <div className="bg-pink-50 border-2 border-pink-200 rounded-2xl p-5 sm:p-6">
              <h2 className="text-xl font-black text-gray-900 mb-1">Women's Competition Strategy Workshop</h2>
              <p className="text-sm font-bold text-pink-800 mb-2">Wednesday 20 January 2027, full day</p>
              <p className="text-gray-700 text-sm leading-relaxed">
                Open to all women, whether or not you're competing at Nationals. Spaces are limited.
              </p>
              <button onClick={() => navigate('/women')}
                className="mt-4 text-xs font-bold px-3 py-1.5 rounded-lg text-white transition" style={{ background: SNZ_BLUE }}>
                Details and signup →
              </button>
            </div>

            {/* Prize giving callout */}
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <span className="text-3xl flex-shrink-0">🏆</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-emerald-700 uppercase tracking-widest mb-1">Prize Giving & Dinner</p>
                  <h2 className="text-xl font-black text-gray-900 mb-2">Saturday night, 23 January 2027</h2>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    <strong>Tairua Rugby Club</strong>, 2 Manaia Road, Tairua 3508.
                    Prize giving is held over dinner after <strong>day two of the Open</strong>, starting once weigh-in
                    has finished and scoring is complete. Come along to celebrate the week and see the trophies presented.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <a href="https://www.google.com/maps/search/?api=1&query=Tairua+Rugby+Club%2C+2+Manaia+Road%2C+Tairua+3508"
                      target="_blank" rel="noopener noreferrer"
                      className="text-xs font-bold px-3 py-1.5 rounded-lg border border-emerald-300 text-emerald-800 bg-white hover:bg-emerald-100 transition">
                      📍 Map
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-black text-gray-900 mb-3">About the Nationals</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                The SNZ National Championships are the pinnacle of competitive spearfishing in Aotearoa New Zealand.
                Held annually, Nationals brings together the country's best spearfishers for a week of competition,
                camaraderie, and celebration of our sport.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                The 2027 Nationals will be held at Tairua, Coromandel Peninsula, 19–24 January 2027.
                <strong> Registrations are open now</strong> — see the Events tab for entry fees and the Register tab to enter your team.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                {[
                  { label: 'Location', value: 'Tairua, Coromandel', icon: '📍' },
                  { label: 'Dates', value: '19–24 Jan 2027', icon: '📅' },
                  { label: 'Events', value: '8 competitions', icon: '🏆' },
                ].map(item => (
                  <div key={item.label} className="bg-gray-50 rounded-xl p-4 text-center">
                    <p className="text-2xl mb-1">{item.icon}</p>
                    <p className="font-black text-gray-900 text-sm">{item.value}</p>
                    <p className="text-xs text-gray-400">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick event cards */}
            <div className="space-y-3">
              <h2 className="text-lg font-black text-gray-900 px-1">Events at a Glance</h2>
              {SUB_EVENTS.filter(ev => ev.id !== 'silveroldie').map(ev => (
                <div key={ev.id} className="bg-white border rounded-xl p-4 flex items-center gap-4"
                  style={{ borderColor: ev.borderColor }}>
                  <span className="text-2xl flex-shrink-0">{ev.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-gray-900 text-sm">{ev.name}</p>
                    <p className="text-xs text-gray-500 truncate">{ev.format}</p>
                    {fmtEventDateRange(eventDatesFor(nationals, ev.id)) && (
                      <p className="text-xs font-semibold mt-0.5" style={{ color: ev.color }}>
                        📅 {fmtEventDateRange(eventDatesFor(nationals, ev.id))}
                      </p>
                    )}
                  </div>
                  <button onClick={() => setActiveTab('events')}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 flex-shrink-0">
                    Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Events tab */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            <p className="text-gray-500 text-sm">Registration is open now. Entry fees below are charged per diver at checkout.</p>
            {SUB_EVENTS.filter(ev => ev.id !== 'silveroldie').map(ev => {
              const fee = feeFor(nationals, ev.id)
              return (
              <div key={ev.id} className="bg-white border-2 rounded-2xl overflow-hidden"
                style={{ borderColor: ev.borderColor }}>
                <div className="px-5 py-4" style={{ background: ev.bgColor }}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{ev.emoji}</span>
                    <div>
                      <h3 className="font-black text-gray-900 text-lg">{ev.name}</h3>
                      <p className="text-xs font-semibold" style={{ color: ev.color }}>{ev.format}</p>
                    </div>
                    {ev.autoQualify ? (
                      <span className="ml-auto text-xs font-black px-2 py-1 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                        ✦ Auto-qualify
                      </span>
                    ) : fee?.isEarlyBirdNow ? (
                      <span className="ml-auto text-xs font-black px-2 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                        🐦 Early bird price
                      </span>
                    ) : (
                      <span className="ml-auto text-xs font-black px-2 py-1 rounded-full bg-teal-100 text-teal-700 border border-teal-200">
                        👤 Per diver
                      </span>
                    )}
                  </div>
                </div>
                <div className="px-5 py-4 space-y-3">
                  {fmtEventDateRange(eventDatesFor(nationals, ev.id)) ? (
                    <div className="flex items-center gap-3 rounded-xl px-4 py-3 border"
                      style={{ background: ev.bgColor, borderColor: ev.borderColor }}>
                      <span className="text-xl">📅</span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: ev.color }}>Date</p>
                        <p className="font-black text-gray-900">{fmtEventDateRange(eventDatesFor(nationals, ev.id))}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 rounded-xl px-4 py-3 border border-gray-100 bg-gray-50">
                      <span className="text-xl">📅</span>
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Date</p>
                        <p className="text-sm text-gray-400">TBC — check back soon</p>
                      </div>
                    </div>
                  )}
                  <p className="text-sm text-gray-600 leading-relaxed">{ev.description}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Prizes</p>
                      <p className="text-sm text-gray-700">{ev.prizes}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Eligibility</p>
                      <p className="text-sm text-gray-700">{ev.eligibility}</p>
                    </div>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-1">
                    {ev.autoQualify ? (
                      <p className="text-xs font-bold text-amber-700">No additional fee — automatic when you qualify</p>
                    ) : !nationals?.category_fees ? (
                      <p className="text-xs font-bold text-amber-700">Entry fee: TBC</p>
                    ) : !fee ? (
                      <p className="text-xs font-bold text-amber-700">Entry fee: TBC</p>
                    ) : fee.current === 0 ? (
                      <p className="text-xs font-bold text-amber-700">Free entry — no charge, per diver</p>
                    ) : (
                      <>
                        <p className="text-xs font-bold text-amber-700">
                          Entry fee: ${fee.current} per diver{fee.isEarlyBirdNow ? ' 🐦 early bird price' : ''}
                        </p>
                        {fee.earlyBird != null && (
                          <p className="text-xs text-amber-600">
                            {fee.isEarlyBirdNow
                              ? `Standard price $${fee.standard} applies from ${new Date(nationals.early_bird_cutoff).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })}`
                              : `Early bird pricing has closed — standard price applies`}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
              )
            })}
          </div>
        )}

        {/* Register tab */}
        {activeTab === 'register' && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-black text-gray-900 mb-2">Team Registration</h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-4">
                Registration for the 2027 Nationals is open now. Both divers must be active paid SNZ members to register.
                You'll select your events and pay the combined entry fee in a single checkout.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                <p className="text-sm font-black text-blue-900 mb-1">How entry works</p>
                <ul className="text-sm text-blue-800 space-y-1.5">
                  <li>• Both divers must be active SNZ members ($10/year)</li>
                  <li>• Pick and mix — enter any events you want, no minimum</li>
                  <li>• Juniors/Women's, Over 60s, and Open are selected per team</li>
                  <li>• 📸 Photography and 🐟 Fin Swim are per diver — one or both can enter independently</li>
                  <li>• You only pay for the events you choose</li>
                  <li>• One Stripe payment covers your full entry</li>
                  <li>
                    • {nationals?.early_bird_cutoff && new Date() < new Date(nationals.early_bird_cutoff)
                      ? `🐦 Early bird pricing is active now — ends ${new Date(nationals.early_bird_cutoff).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })}`
                      : '🐦 Early bird pricing has closed — standard prices apply'}
                  </li>
                  <li>• Merch orders can be placed at registration</li>
                </ul>
              </div>
              {nationals?.status === 'open' ? (
                <button onClick={() => navigate('/nationals/register')}
                  className="w-full py-3 rounded-xl font-black text-white text-sm"
                  style={{ background: SNZ_BLUE }}>
                  Register Your Team →
                </button>
              ) : (
                <>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <p className="text-sm font-black text-amber-800">🗓 Registration opening date TBC — event 19–24 January 2027</p>
                    <p className="text-xs text-amber-700 mt-1">Make sure your SNZ membership is active so you're ready to register the moment entries open.</p>
                  </div>
                  {!session && (
                    <button onClick={() => navigate('/membership')}
                      className="w-full mt-4 py-3 rounded-xl font-black text-white text-sm"
                      style={{ background: SNZ_BLUE }}>
                      Join SNZ Now — Be Ready to Enter →
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Individual event entry */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <h2 className="text-xl font-black text-gray-900 mb-2">Individual Event Entry</h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-4">
                Not entering the Open? You can enter individual events (Juniors, Photography, Fin Swim, Under 23) on their own with an optional safety diver. The Women's Championship is a sub-division of the Open — enter as a pair.
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-600 space-y-1.5 mb-4">
                <p>• Pick one or more individual events</p>
                <p>• Name a safety diver/observer (optional)</p>
                <p>• Same per-event pricing as team entries</p>
                <p>• SNZ membership still required</p>
              </div>
              <button onClick={() => navigate('/nationals/register/individual')}
                className="w-full py-3 rounded-xl font-black text-white text-sm"
                style={{ background: SNZ_BLUE }}>
                Register for Individual Events →
              </button>
            </div>
          </div>
        )}

        {/* Results tab */}
        {/* Fish List tab (read-only — species/points are managed in Admin) */}
        {activeTab === 'fishlist' && (
          <div className="space-y-4">
            <div className="flex gap-1.5 flex-wrap">
              {FISH_DIVS.map(d => (
                <button key={d.id} onClick={() => setFishDiv(d.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-bold transition border ${fishDiv === d.id ? 'text-white border-transparent' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                  style={fishDiv === d.id ? { background: SNZ_BLUE } : {}}>
                  {d.label}
                  <span className={`ml-1.5 text-xs ${fishDiv === d.id ? 'text-white/70' : 'text-gray-400'}`}>
                    {(fishLists[d.id] || []).length}
                  </span>
                </button>
              ))}
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-900">{FISH_DIVS.find(d => d.id === fishDiv)?.label} Fish List</h3>
                <p className="text-xs text-gray-400 mt-0.5">{(fishLists[fishDiv] || []).length} species · Base pts + 10pts/kg up to max weight</p>
              </div>

              {(fishLists[fishDiv] || []).length === 0 ? (
                <div className="px-4 py-12 text-center text-gray-400 text-sm">Fish list not published yet — check back soon.</div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-4">
                  {fishLists[fishDiv].map(f => (
                    <div key={f.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                      <div className="w-full h-24 bg-gray-50 flex items-center justify-center text-3xl overflow-hidden">
                        {f.photo_url
                          ? <img src={f.photo_url} alt={f.species_name} className="w-full h-full object-cover" onError={e => e.target.remove()} />
                          : '🐟'}
                      </div>
                      <div className="p-2">
                        <p className="font-bold text-gray-900 text-xs leading-tight">{f.species_name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{f.points} pts + up to {f.max_weight_kg}kg</p>
                        {f.weigh_separately && <span className="text-xs font-bold text-amber-600 block">⚖ Weigh sep.</span>}
                        {f.allow_multiples && f.max_count > 1 && <span className="text-xs font-bold text-blue-600 block">×{f.max_count} allowed</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center">
            <p className="text-4xl mb-3">🏆</p>
            <h2 className="text-xl font-black text-gray-900 mb-2">2027 Results</h2>
            <p className="text-gray-500 text-sm mb-4">Live leaderboards for every event — Open, Women's, Juniors, Under 23, Photography, 60+ Boat, Fin Swim and Super Diver.</p>
            <button onClick={() => navigate('/nationals/leaderboard')}
              className="px-5 py-2.5 rounded-xl font-black text-white text-sm" style={{ background: SNZ_BLUE }}>
              View Live Leaderboards →
            </button>
          </div>
        )}

      </div>

      <HostedBy comp={nationals} className="mt-8" />
      <SponsorBar comp={nationals} />
      <CompCopilotFAB competitionId={nationals?.id} competitionName={nationals?.name || 'SNZ Nationals 2027'} mode="competitor" />
    </div>
  )
}
