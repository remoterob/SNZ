import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useMemberSession, MemberAuthGate } from './MemberAuthGate'
import { onlineCardState, AGM_START_CAVEAT } from '../lib/agm'

const SNZ_BLUE = '#2B6CB0'

function fmtStart(s) {
  if (!s) return ''
  return new Date(s).toLocaleString('en-NZ', {
    weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit',
  })
}

// Register to attend an AGM / SGM online via Google Meet, and join on the day.
// `meeting` needs id, title, kind, status, meeting_date.
export default function AGMOnlineCard({ meeting, id }) {
  const navigate = useNavigate()
  const { session, member, loading: sessionLoading } = useMemberSession()
  const [registered, setRegistered] = useState(false)
  const [count, setCount] = useState(null)
  const [checking, setChecking] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => new Date())

  // Re-check every minute so the Join button appears without a refresh.
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60 * 1000)
    return () => clearInterval(t)
  }, [])

  const load = useCallback(async () => {
    if (!meeting?.id) return
    const { data: c } = await supabase.rpc('agm_virtual_registration_count', { p_meeting_id: meeting.id })
    setCount(typeof c === 'number' ? c : null)
    if (member?.id) {
      const { data } = await supabase.from('agm_virtual_registrations')
        .select('id').eq('meeting_id', meeting.id).eq('member_id', member.id).maybeSingle()
      setRegistered(!!data)
    } else {
      setRegistered(false)
    }
    setChecking(false)
  }, [meeting?.id, member?.id])

  useEffect(() => { if (!sessionLoading) load() }, [sessionLoading, load])

  if (!meeting) return null

  const state = onlineCardState({
    loading: sessionLoading || checking, session, member, meeting, registered, now,
  })

  const register = async () => {
    setBusy(true); setError('')
    const { error: err } = await supabase.from('agm_virtual_registrations')
      .insert({ meeting_id: meeting.id, member_id: member.id })
    if (err && err.code !== '23505') setError('Sorry, we couldn\'t register you. Please try again.')
    await load()
    setBusy(false)
  }

  const cancel = async () => {
    setBusy(true); setError('')
    await supabase.from('agm_virtual_registrations')
      .delete().eq('meeting_id', meeting.id).eq('member_id', member.id)
    await load()
    setBusy(false)
  }

  const join = async () => {
    setError('')
    // Open the tab inside the click so popup blockers allow it, then point it at Meet.
    const tab = window.open('', '_blank')
    setBusy(true)
    const { data: url, error: err } = await supabase.rpc('agm_join_link', { p_meeting_id: meeting.id })
    setBusy(false)
    if (err || !url) {
      tab?.close()
      setError('The meeting link isn\'t available yet. Try again closer to the start, or refresh the page.')
      return
    }
    if (tab) tab.location.href = url
    else window.location.href = url
  }

  return (
    <div id={id} className="bg-white border-2 border-blue-300 rounded-2xl p-5 sm:p-6 scroll-mt-4" data-testid="agm-online-card">
      <div className="flex items-start gap-4">
        <span className="text-3xl flex-shrink-0">🎥</span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-black text-blue-700 uppercase tracking-widest mb-1">Can't make it in person?</p>
          <h2 className="text-xl font-black text-gray-900 mb-2">Attend the {meeting.kind || 'AGM'} online</h2>
          <p className="text-sm text-gray-600 mb-3">
            <strong>{fmtStart(meeting.meeting_date)}</strong>, {AGM_START_CAVEAT}.
          </p>
          <ul className="text-sm text-gray-700 leading-relaxed space-y-1.5 mb-4">
            <li>📹 The meeting runs on <strong>Google Meet</strong>. We'll have a camera on the room so you can see what's happening and take part.</li>
            <li>🗳️ Every motion is voted on live in the <strong>SNZ Hub app</strong>, so you vote the same way as members in the room.</li>
            <li>✅ Online attendance is for <strong>paid-up SNZ members</strong>. Register below and the Join button appears here on the day, from an hour before the start.</li>
            <li>⏱️ If weigh-in or protests run late, the start may be delayed. Join from 6pm and the Meet will show you when we're about to begin.</li>
          </ul>

          {state === 'loading' && <p className="text-sm text-gray-400">Loading…</p>}

          {state === 'closed' && (
            <p className="text-sm font-bold text-gray-500">This meeting has finished.</p>
          )}

          {state === 'signin' && (
            <MemberAuthGate message="Sign in with your SNZ membership to register for online attendance." />
          )}

          {state === 'not_member' && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <p className="text-sm font-bold text-amber-800 mb-1">You need to be a paid-up member to attend online</p>
              <p className="text-xs text-amber-700 mb-3">Renew or join, then come back to this page to register.</p>
              <button onClick={() => navigate('/membership')}
                className="text-sm font-bold px-4 py-2 rounded-lg text-white" style={{ background: SNZ_BLUE }}>
                Renew / join SNZ →
              </button>
            </div>
          )}

          {state === 'register' && (
            <button onClick={register} disabled={busy} data-testid="agm-online-register"
              className="text-sm font-bold px-4 py-2.5 rounded-lg text-white disabled:opacity-50" style={{ background: SNZ_BLUE }}>
              {busy ? 'Registering…' : 'Register to attend online'}
            </button>
          )}

          {(state === 'registered' || state === 'join') && (
            <div className="rounded-xl bg-green-50 border border-green-200 p-4">
              <p className="text-sm font-bold text-green-800 mb-1">✓ You're registered to attend online</p>
              {state === 'registered' && (
                <p className="text-xs text-green-700">
                  Come back to this page on the day. The Join Google Meet button appears here from an hour before the start.
                </p>
              )}
              {state === 'join' && (
                <div className="flex flex-wrap gap-2 mt-3">
                  <button onClick={join} disabled={busy} data-testid="agm-online-join"
                    className="text-sm font-bold px-4 py-2.5 rounded-lg text-white bg-green-600 hover:bg-green-700 disabled:opacity-50">
                    {busy ? 'Opening…' : '🎥 Join Google Meet'}
                  </button>
                  <button onClick={() => navigate(`/agm/${meeting.id}`)}
                    className="text-sm font-bold px-4 py-2.5 rounded-lg border border-green-300 text-green-800 bg-white hover:bg-green-100">
                    🗳️ Open motions & vote
                  </button>
                </div>
              )}
              <button onClick={cancel} disabled={busy}
                className="mt-3 text-xs font-bold text-gray-500 underline hover:text-gray-700 disabled:opacity-50">
                Cancel my registration
              </button>
            </div>
          )}

          {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
          {count > 0 && <p className="text-xs text-gray-400 mt-3">{count} member{count === 1 ? '' : 's'} registered to attend online</p>}
        </div>
      </div>
    </div>
  )
}
