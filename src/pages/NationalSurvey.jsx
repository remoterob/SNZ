import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMemberSession } from '../components/MemberAuthGate'
import { SECTIONS, SURVEY_TITLE, validateQuestion } from '../lib/nationalSurvey2026'

const SNZ_BLUE = '#2B6CB0'
const SNZ_DARK = '#1e3a5f'
const DRAFT_KEY = 'snz_national_survey_2026_draft'

// Flip to false to close the survey (netlify/functions/national-survey-submit.mjs has its own flag).
const SURVEY_OPEN = true

// ── Field UI (same pill idiom as NearMissReport) ─────────────────────────────
function Pill({ selected, onClick, children, testId }) {
  return (
    <button type="button" onClick={onClick} data-testid={testId} aria-pressed={selected}
      className={`text-left px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition ${
        selected ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
      }`}>
      {children}
    </button>
  )
}

function OtherBox({ q, answers, set }) {
  const v = answers[q.id]
  const show = v === 'other' || (Array.isArray(v) && v.includes('other'))
  if (!show) return null
  return (
    <input type="text" value={answers[`${q.id}_other`] || ''} maxLength={500}
      onChange={e => set(`${q.id}_other`, e.target.value)} placeholder="Please specify"
      className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
  )
}

function SingleQ({ q, answers, set }) {
  return (
    <div className="flex flex-col gap-2">
      {q.options.map(o => (
        <Pill key={o.value} selected={answers[q.id] === o.value} testId={`opt-${q.id}-${o.value}`}
          onClick={() => set(q.id, answers[q.id] === o.value ? '' : o.value)}>{o.label}</Pill>
      ))}
      <OtherBox q={q} answers={answers} set={set} />
    </div>
  )
}

function MultiQ({ q, answers, set }) {
  const cur = answers[q.id] || []
  const toggle = (v) => {
    if (q.exclusive?.includes(v)) { set(q.id, cur.includes(v) ? [] : [v]); return }
    const base = cur.filter(c => !q.exclusive?.includes(c))
    if (base.includes(v)) { set(q.id, base.filter(c => c !== v)); return }
    if (q.max && base.length >= q.max) return
    set(q.id, [...base, v])
  }
  return (
    <div className="flex flex-col gap-2">
      {q.max && <p className="text-xs text-gray-400 -mt-1">{cur.length} of {q.max} selected</p>}
      {q.options.map(o => (
        <Pill key={o.value} selected={cur.includes(o.value)} testId={`opt-${q.id}-${o.value}`}
          onClick={() => toggle(o.value)}>{o.label}</Pill>
      ))}
      <OtherBox q={q} answers={answers} set={set} />
    </div>
  )
}

function MatrixQ({ q, answers, set }) {
  const cur = answers[q.id] || {}
  const pick = (row, val) => {
    const next = { ...cur }
    if (next[row] === val) delete next[row]; else next[row] = val
    set(q.id, next)
  }
  return (
    <div className="space-y-3">
      {q.rows.map(r => (
        <div key={r.value} className="border border-gray-100 rounded-xl p-3">
          <p className="text-sm text-gray-800 mb-2">{r.label}</p>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${q.scale.length}, minmax(0, 1fr))` }}>
            {q.scale.map(s => (
              <button key={s} type="button" onClick={() => pick(r.value, s)} aria-pressed={cur[r.value] === s}
                data-testid={`opt-${q.id}-${r.value}-${s}`}
                className={`px-2 py-2 rounded-lg border-2 text-xs font-bold transition ${
                  cur[r.value] === s ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}>{s}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ChecksQ({ q, answers, set }) {
  const cur = answers[q.id] || {}
  const toggle = (row, col) => {
    const cols = cur[row] || []
    const nextCols = cols.includes(col) ? cols.filter(c => c !== col) : [...cols, col]
    const next = { ...cur }
    if (nextCols.length) next[row] = nextCols; else delete next[row]
    set(q.id, next)
  }
  return (
    <div className="space-y-2">
      {q.rows.map(r => (
        <div key={r.value} className="flex items-center justify-between gap-3 border border-gray-100 rounded-xl px-3 py-2">
          <p className="text-sm text-gray-800">{r.label}</p>
          <div className="flex gap-2 flex-shrink-0">
            {q.columns.map(c => {
              const on = (cur[r.value] || []).includes(c.value)
              return (
                <button key={c.value} type="button" onClick={() => toggle(r.value, c.value)} aria-pressed={on}
                  data-testid={`opt-${q.id}-${r.value}-${c.value}`}
                  className={`px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold transition ${
                    on ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}>{on ? '✓ ' : ''}{c.label}</button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function TextQ({ q, answers, set }) {
  return (
    <textarea value={answers[q.id] || ''} onChange={e => set(q.id, e.target.value)} rows={4} maxLength={5000}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
  )
}

function ContactQ({ answers, set }) {
  const cls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300'
  return (
    <div className="grid sm:grid-cols-2 gap-2">
      <input type="text" value={answers.contact_name || ''} onChange={e => set('contact_name', e.target.value)}
        placeholder="Name" maxLength={120} className={cls} />
      <input type="email" value={answers.contact_email || ''} onChange={e => set('contact_email', e.target.value)}
        placeholder="Email" maxLength={200} className={cls} />
    </div>
  )
}

const RENDERERS = { single: SingleQ, multi: MultiQ, matrix: MatrixQ, checks: ChecksQ, text: TextQ, contact: ContactQ }

function Question({ q, answers, set, error }) {
  const R = RENDERERS[q.type]
  return (
    <div id={`question-${q.id}`} className={`bg-white border rounded-2xl p-5 ${error ? 'border-red-300' : 'border-gray-200'}`}>
      <p className="text-sm font-bold text-gray-800 mb-1">
        <span className="text-gray-400 mr-1">{q.id.slice(1)}.</span>{q.text}
        {q.required && <span className="text-red-500"> *</span>}
      </p>
      {q.help && <p className="text-xs text-gray-500 mb-3">{q.help}</p>}
      <div className={q.help ? '' : 'mt-3'}><R q={q} answers={answers} set={set} /></div>
      {error && <p className="text-xs text-red-600 mt-2" role="alert">{error}</p>}
    </div>
  )
}

function Shell({ navigate, children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div style={{ background: SNZ_DARK }} className="px-6 py-3 flex items-center gap-3 border-b border-blue-900">
        <button onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          ← SNZ Hub
        </button>
        <span className="text-white/50">/</span>
        <span className="text-white font-bold text-sm">{SURVEY_TITLE}</span>
        <button onClick={() => navigate('/admin/national-survey')} data-testid="survey-admin-link"
          className="ml-auto flex items-center gap-1.5 text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          ⚙ Admin
        </button>
      </div>
      <div className="max-w-2xl mx-auto px-4 py-8">{children}</div>
    </div>
  )
}

export default function NationalSurvey() {
  const navigate = useNavigate()
  const { session, member } = useMemberSession()

  const [step, setStep] = useState(-1) // -1 = intro
  const [answers, setAnswers] = useState({})
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [done, setDone] = useState(false)
  const honeypotRef = useRef(null)
  const formStartedAt = useRef(Date.now())
  const restoredRef = useRef(false)
  const prefilledRef = useRef(false)

  // Restore a draft — this is a long survey, so it survives closing the tab.
  useEffect(() => {
    if (restoredRef.current) return
    restoredRef.current = true
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
      if (saved?.answers) setAnswers(saved.answers)
      if (typeof saved?.step === 'number') setStep(saved.step)
      if (saved?.startedAt) formStartedAt.current = saved.startedAt
    } catch {}
  }, [])

  useEffect(() => {
    if (!restoredRef.current || done) return
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ answers, step, startedAt: formStartedAt.current }))
  }, [answers, step, done])

  // Members: prefill contact details and membership (both editable).
  useEffect(() => {
    if (prefilledRef.current || !member) return
    prefilledRef.current = true
    setAnswers(a => ({
      ...a,
      contact_name: a.contact_name || member.name || '',
      contact_email: a.contact_email || member.email || '',
    }))
  }, [member])

  const set = (key, value) => {
    setAnswers(a => ({ ...a, [key]: value }))
    setErrors(e => (e[key] ? { ...e, [key]: undefined } : e))
  }

  const section = SECTIONS[step]
  const isLast = step === SECTIONS.length - 1

  const validateSection = () => {
    const e = {}
    for (const q of section.questions) {
      const err = validateQuestion(q, answers)
      if (err) e[q.id] = err
    }
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) document.getElementById(`question-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return !first
  }

  const go = (n) => { setStep(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const next = () => { if (validateSection()) go(step + 1) }

  const submit = async () => {
    if (!validateSection()) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await fetch('/.netlify/functions/national-survey-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers,
          user_id: session?.user?.id || null,
          honeypot: honeypotRef.current?.value || '',
          form_started_at: formStartedAt.current,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Submission failed')
      localStorage.removeItem(DRAFT_KEY)
      setDone(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!SURVEY_OPEN) {
    return (
      <Shell navigate={navigate}>
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center space-y-3">
          <div className="text-5xl">📋</div>
          <h1 className="text-2xl font-black text-gray-900">The survey has closed</h1>
          <p className="text-gray-600 text-sm">Thank you to everyone who took part. We'll share the results with members soon.</p>
        </div>
      </Shell>
    )
  }

  if (done) {
    return (
      <Shell navigate={navigate}>
        <div className="bg-white border border-green-200 rounded-2xl p-8 text-center space-y-4">
          <div className="text-6xl">✅</div>
          <h1 className="text-2xl font-black text-gray-900">Thank you</h1>
          <p className="text-gray-600 text-sm">
            Your response has been recorded. Please share the survey with your dive buddies, because the more
            spearfishers who take part, the stronger the picture we can put in front of decision-makers.
          </p>
          <button onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/national-survey`)}
            className="w-full py-2.5 rounded-xl font-bold text-sm border-2 border-gray-200 text-gray-600 hover:border-gray-300 transition">
            🔗 Copy link to share
          </button>
          <button onClick={() => navigate('/')}
            className="w-full py-3 rounded-xl font-black text-white text-sm" style={{ background: SNZ_BLUE }}>
            Back to the SNZ Hub
          </button>
        </div>
      </Shell>
    )
  }

  if (step === -1) {
    return (
      <Shell navigate={navigate}>
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <h1 className="text-2xl font-black text-gray-900">{SURVEY_TITLE}</h1>
          <p className="text-gray-700 text-sm leading-relaxed">
            Help us build a picture of New Zealand's spearfishing community: who we are, why we dive, what we
            spend, how we stay safe, our experiences with sharks, and what matters most for the future. The
            results will help SNZ represent spearfishers to government, researchers and the wider community.
          </p>
          <p className="text-gray-700 text-sm leading-relaxed">
            It's open to every spearfisher, whether or not you're a member of SNZ or a club, and takes about
            15 minutes. Your answers are saved on this device as you go, so you can come back and finish later.
            Responses are only reported in aggregate.
          </p>
          <p className="text-xs text-gray-500 leading-relaxed">
            The questions follow the Australian Underwater Federation's National Spearfishing Survey 2026
            (Randell &amp; Smith), adapted for New Zealand, so our results can be compared with theirs.
          </p>
          <button onClick={() => go(0)} data-testid="survey-start"
            className="w-full py-3 rounded-xl font-black text-white text-sm" style={{ background: SNZ_BLUE }}>
            {Object.keys(answers).length ? 'Continue the survey' : 'Start the survey'}
          </button>
        </div>
      </Shell>
    )
  }

  return (
    <Shell navigate={navigate}>
      <div className="mb-6">
        <div className="flex justify-between text-xs font-bold text-gray-500 mb-1.5">
          <span>Section {step + 1} of {SECTIONS.length}</span>
          <span>{section.title}</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width: `${((step + 1) / SECTIONS.length) * 100}%`, background: SNZ_BLUE }} />
        </div>
      </div>

      <h2 className="text-xl font-black text-gray-900 mb-1">{section.title}</h2>
      {section.intro && <p className="text-sm text-gray-500 mb-4">{section.intro}</p>}

      {/* Honeypot — hidden from people, tempting to bots. */}
      <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off"
        className="absolute -left-[9999px] w-px h-px opacity-0" aria-hidden="true" />

      <div className="space-y-4 mt-4">
        {section.questions.map(q => (
          <Question key={q.id} q={q} answers={answers} set={set} error={errors[q.id]} />
        ))}
      </div>

      {submitError && (
        <p className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3" role="alert">{submitError}</p>
      )}

      <div className="flex gap-3 mt-6">
        <button type="button" onClick={() => go(step - 1)}
          className="px-5 py-3 rounded-xl font-bold text-sm border-2 border-gray-200 text-gray-600 hover:border-gray-300 transition">
          Back
        </button>
        {isLast ? (
          <button type="button" onClick={submit} disabled={submitting} data-testid="survey-submit"
            className="flex-1 py-3 rounded-xl font-black text-white text-sm disabled:opacity-50" style={{ background: SNZ_BLUE }}>
            {submitting ? 'Submitting…' : 'Submit survey'}
          </button>
        ) : (
          <button type="button" onClick={next} data-testid="survey-next"
            className="flex-1 py-3 rounded-xl font-black text-white text-sm" style={{ background: SNZ_BLUE }}>
            Next: {SECTIONS[step + 1].title}
          </button>
        )}
      </div>
    </Shell>
  )
}
