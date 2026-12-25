import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useMemberSession } from '../components/MemberAuthGate'
import {
  WORKSHOP_SLUG, WORKSHOP_TITLE, WORKSHOP_DATE_LABEL, WORKSHOP_PHOTO, WORKSHOP_TOPICS,
  SKILL_LEVELS, EMPTY_SIGNUP, signupFromMember, needsGuardian, needsGuardianPresent, validateSignup,
} from '../lib/womensWorkshop'

const SNZ_BLUE = '#2B6CB0'
const SNZ_DARK = '#1e3a5f'

const inputCls = (err) =>
  `w-full border rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 ${err ? 'border-red-400' : 'border-gray-300'}`

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-gray-700 mb-1">{label}</label>
      {children}
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-xs font-semibold text-red-600 mt-1">{error}</p>}
    </div>
  )
}

function Check({ id, checked, onChange, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-2.5 text-sm text-gray-700 cursor-pointer">
        <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="mt-0.5 w-4 h-4" />
        <span>{children}</span>
      </label>
      {error && <p className="text-xs font-semibold text-red-600 mt-1">{error}</p>}
    </div>
  )
}

function SignupForm({ session, member, onDone }) {
  const navigate = useNavigate()
  const [f, setF] = useState(EMPTY_SIGNUP)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const honeypot = useRef(null)

  // Fill blanks from the member profile; anything already typed is kept.
  useEffect(() => {
    if (!session) return
    const known = signupFromMember(member, session)
    setF(prev => {
      const next = { ...prev }
      for (const k of Object.keys(known)) if (!next[k]) next[k] = known[k]
      return next
    })
  }, [session, member])

  const set = (k, v) => {
    setF(prev => ({ ...prev, [k]: v }))
    setErrors(prev => ({ ...prev, [k]: undefined }))
  }

  const minor = needsGuardian(f.dob)
  const under16 = needsGuardianPresent(f.dob)

  const text = (k, label, props = {}, hint) => (
    <Field id={k} label={label} error={errors[k]} hint={hint}>
      <input id={k} value={f[k]} onChange={e => set(k, e.target.value)} aria-invalid={!!errors[k]}
        className={inputCls(errors[k])} {...props} />
    </Field>
  )

  const showErrors = (errs) => {
    setErrors(errs)
    setError('Please check the highlighted answers.')
    document.getElementById(Object.keys(errs)[0])?.focus()
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const errs = validateSignup(f)
    if (Object.keys(errs).length) return showErrors(errs)
    setSubmitting(true)
    try {
      const res = await fetch('/.netlify/functions/womens-workshop-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signup: f, honeypot: honeypot.current?.value || '', access_token: session?.access_token || null,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (data.errors) return showErrors(data.errors)
      if (!res.ok) throw new Error(data.error || 'Could not save your signup. Please try again.')
      onDone(f.full_name.trim().split(' ')[0])
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {session ? (
        <p className="text-sm text-gray-600 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
          We've filled in what we have from your SNZ profile. Change anything that isn't right. It won't update your profile.
        </p>
      ) : (
        <p className="text-sm text-gray-600">
          You don't need to be an SNZ member. If you are,{' '}
          <button type="button" onClick={() => navigate('/membership/login')} className="font-bold underline" style={{ color: SNZ_BLUE }}>sign in</button>
          {' '}first and we'll fill in your details.
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {text('full_name', 'Name', { autoComplete: 'name' })}
        {text('dob', 'Date of birth', { type: 'date', autoComplete: 'bday' })}
        {text('email', 'Email', { type: 'email', autoComplete: 'email' }, "We'll send the full details here.")}
        {text('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
      </div>

      <Field id="skill_level" label="Skill level" error={errors.skill_level}>
        <select id="skill_level" value={f.skill_level} onChange={e => set('skill_level', e.target.value)}
          aria-invalid={!!errors.skill_level} className={inputCls(errors.skill_level)}>
          <option value="">Choose one</option>
          {SKILL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </Field>

      <div className="grid sm:grid-cols-2 gap-4">
        {text('safety_name', 'Safety contact', {}, 'Someone we can call if anything goes wrong.')}
        {text('safety_phone', 'Safety contact phone', { type: 'tel' })}
      </div>

      <Field id="goals" label="Your goals for the session" error={errors.goals}>
        <textarea id="goals" rows={4} maxLength={2000} value={f.goals} onChange={e => set('goals', e.target.value)}
          aria-invalid={!!errors.goals} className={inputCls(errors.goals)}
          placeholder="What would you like to learn or get out of the day?" />
      </Field>

      {minor && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-4" data-testid="guardian">
          <p className="text-sm text-amber-900">
            <strong>Under 18s need a parent or guardian's consent.</strong>
            {under16 && ' Under 16s also need a parent or guardian to be there on the day.'}
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {text('guardian_name', 'Parent or guardian name')}
            {text('guardian_phone', 'Parent or guardian phone', { type: 'tel' })}
          </div>
          <Check id="guardian_consent" checked={f.guardian_consent} onChange={v => set('guardian_consent', v)} error={errors.guardian_consent}>
            I'm the parent or guardian and I agree to them attending.
          </Check>
          {under16 && (
            <Check id="guardian_attending" checked={f.guardian_attending} onChange={v => set('guardian_attending', v)} error={errors.guardian_attending}>
              A parent or guardian will be present at the workshop.
            </Check>
          )}
        </div>
      )}

      <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px' }} />

      {error && <p role="alert" className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={submitting}
        className="w-full py-3 rounded-xl font-black text-white text-sm disabled:opacity-50" style={{ background: SNZ_BLUE }}>
        {submitting ? 'Saving…' : 'Register my spot'}
      </button>
      <p className="text-xs text-gray-500">Your details are only used by the organisers to run this workshop.</p>
    </form>
  )
}

export default function WomenPage() {
  const navigate = useNavigate()
  const { session, member } = useMemberSession()
  const [open, setOpen] = useState(undefined) // undefined = loading
  const [doneName, setDoneName] = useState(null)
  const [photoOk, setPhotoOk] = useState(true)

  useEffect(() => {
    supabase.from('workshops').select('signups_open').eq('slug', WORKSHOP_SLUG).maybeSingle()
      .then(({ data }) => setOpen(!!data?.signups_open))
  }, [])

  const goToForm = () => document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="min-h-screen bg-gray-50">
      <div style={{ background: SNZ_DARK }} className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
        <button onClick={() => navigate('/')}
          className="text-white font-bold text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          ← SNZ Hub
        </button>
        <span className="text-white/80 text-sm font-bold hidden sm:block">Women in Spearfishing</span>
        <button onClick={() => navigate('/admin/women')}
          className="text-xs font-bold text-white bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition">
          ⚙ Admin
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden sm:flex">
          {photoOk && (
            <img src={WORKSHOP_PHOTO} alt="Three divers in wetsuits on a boat, each holding up a kingfish"
              onError={() => setPhotoOk(false)}
              className="w-full h-72 sm:h-auto sm:w-2/5 object-cover object-top" />
          )}
          <div className="p-5 sm:p-6 flex-1">
            <p className="text-sm font-bold mb-1" style={{ color: SNZ_BLUE }}>Women in Spearfishing</p>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-tight mb-4">{WORKSHOP_TITLE}</h1>
            <dl className="space-y-2 text-sm text-gray-700">
              <div><dt className="font-bold inline">When: </dt><dd className="inline">{WORKSHOP_DATE_LABEL}, full day</dd></div>
              <div><dt className="font-bold inline">Where: </dt><dd className="inline">Tairua, Coromandel. Venue to be confirmed</dd></div>
              <div><dt className="font-bold inline">Cost: </dt><dd className="inline">Free, with an optional koha towards the next workshop</dd></div>
            </dl>
            <p className="text-sm text-gray-600 mt-3">Spaces are limited. We'll share full details closer to the time.</p>
            {open && doneName === null && (
              <button onClick={goToForm} className="mt-4 px-5 py-2.5 rounded-xl font-black text-white text-sm" style={{ background: SNZ_BLUE }}>
                Register your spot
              </button>
            )}
          </div>
        </section>

        <section className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 text-gray-700 leading-relaxed space-y-3">
          <p>
            As part of a new push to support women in spearfishing, we're running a workshop during the{' '}
            <button onClick={() => navigate('/nationals')} className="font-bold underline" style={{ color: SNZ_BLUE }}>NZ Spearfishing Nationals</button>.
          </p>
          <p>
            You don't need to be competing at Nationals to come along. It's open to all women, whether you're lining up
            for your first comp, thinking about giving it a go next season, or just keen to meet other women in the sport
            and learn from experienced divers.
          </p>
          <h2 className="text-lg font-black text-gray-900 pt-2">What we'll cover</h2>
          <ul className="list-disc pl-5 space-y-1">
            {WORKSHOP_TOPICS.map(t => <li key={t}>{t}</li>)}
          </ul>
          <p>Weather permitting, we'd also love to finish off with a relaxed group shore dive, so bring your gear just in case.</p>
          <h2 className="text-lg font-black text-gray-900 pt-2">Under 18?</h2>
          <p>You're welcome with a parent or guardian's consent. If you're under 16, a parent or guardian needs to be there on the day.</p>
        </section>

        <section id="register" className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-black text-gray-900 mb-3">Register your spot</h2>
          {doneName !== null ? (
            <div role="status" className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-900">
              <p className="font-black text-base mb-1">Thanks {doneName}, you're registered.</p>
              <p>We'll email you the full details closer to the time.</p>
            </div>
          ) : open === undefined ? (
            <p className="text-sm text-gray-500">Loading…</p>
          ) : open ? (
            <SignupForm session={session} member={member} onDone={setDoneName} />
          ) : (
            <p className="text-sm text-gray-600">Signups aren't open at the moment.</p>
          )}
        </section>
      </div>
    </div>
  )
}
