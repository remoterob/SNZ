import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toCSV, downloadCSV } from '../lib/csvExport'
import { adminToken } from '../lib/supabase'
import {
  WORKSHOP_TITLE, WORKSHOP_PATH, SIGNUP_CSV_COLUMNS, ageAtWorkshop, needsGuardian, needsGuardianPresent,
} from '../lib/womensWorkshop'

const SNZ_BLUE = '#2B6CB0'
const SNZ_DARK = '#1e3a5f'

async function call(action, extra = {}) {
  const r = await fetch('/.netlify/functions/womens-workshop-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminToken: adminToken(), action, ...extra }),
  })
  const data = await r.json().catch(() => ({}))
  if (r.status === 401) throw new Error('Your admin login has expired. Please sign in again.')
  if (!r.ok) throw new Error(data.error || 'Something went wrong.')
  return data
}

export default function WomenAdmin() {
  const navigate = useNavigate()
  const [signups, setSignups] = useState(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    call('list').then(d => { setSignups(d.signups); setOpen(d.open) }).catch(e => setError(e.message))
  }, [])

  const toggleOpen = async () => {
    setBusy(true)
    setError('')
    try { setOpen((await call('set_open', { open: !open })).open) } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  const exportCSV = () =>
    downloadCSV(`womens-workshop-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(signups, SIGNUP_CSV_COLUMNS))

  return (
    <div className="min-h-screen bg-gray-50">
      <div style={{ background: SNZ_DARK }} className="px-4 sm:px-6 py-3 flex items-center gap-3">
        <button onClick={() => navigate('/admin')} className="text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">← Admin</button>
        <button onClick={() => navigate(WORKSHOP_PATH)} className="ml-auto text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">View page</button>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        <h1 className="text-2xl font-black text-gray-900">{WORKSHOP_TITLE}</h1>
        {error && <p role="alert" className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">{error}</p>}
        {signups === null && !error && <p className="text-gray-500 text-sm">Loading…</p>}

        {signups && (
          <>
            <div className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-wrap items-center gap-3">
              <p className="mr-auto text-gray-700">
                <strong className="text-2xl font-black text-gray-900" data-testid="signup-count">{signups.length}</strong> signed up.
                Signups are <strong>{open ? 'open' : 'closed'}</strong>.
              </p>
              <button onClick={toggleOpen} disabled={busy}
                className="px-4 py-2.5 rounded-xl font-bold text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-40">
                {open ? 'Close signups' : 'Open signups'}
              </button>
              <button onClick={exportCSV} disabled={!signups.length}
                className="px-4 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-40" style={{ background: SNZ_BLUE }}>
                Export CSV
              </button>
            </div>

            {signups.length === 0 && <p className="text-gray-500 text-sm">No signups yet.</p>}
            {signups.map(s => (
              <article key={s.id} className="bg-white border border-gray-200 rounded-2xl p-4 text-sm text-gray-700 space-y-1.5 break-words">
                <h2 className="font-black text-gray-900 text-base">{s.full_name}</h2>
                <p>{s.skill_level} · {ageAtWorkshop(s.dob)} on the day · {s.user_id ? 'signed in' : 'not signed in'}</p>
                <p>{s.email} · {s.phone}</p>
                <p><strong>Safety contact:</strong> {s.safety_name}, {s.safety_phone}</p>
                {needsGuardian(s.dob) && (
                  <p className="text-amber-800">
                    <strong>Parent or guardian:</strong> {s.guardian_name}, {s.guardian_phone}. Consent given
                    {needsGuardianPresent(s.dob) ? ', attending on the day.' : '.'}
                  </p>
                )}
                <p className="whitespace-pre-wrap"><strong>Goals:</strong> {s.goals}</p>
              </article>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
