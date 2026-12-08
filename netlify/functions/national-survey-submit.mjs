// Netlify Function: submit a National Spearfishing Survey response.
//
// Validates against the same question definitions the page renders from
// (src/lib/nationalSurvey2026.js), so a hand-crafted POST can't store
// unknown keys or out-of-range options. survey_responses has no client RLS
// policies (migration 048) — this function, with the service-role key, is
// the only write path. Anti-spam mirrors near-miss-submit.js: honeypot,
// minimum time on form, and a generous per-IP hourly limit.

import { createClient } from '@supabase/supabase-js'
import { SURVEY_SLUG, validateAll, cleanAnswers } from '../../src/lib/nationalSurvey2026.js'

// Flip to false to close the survey to new responses (the page has its own flag).
const SURVEY_OPEN = true

const MIN_FORM_SECONDS = 30
const RATE_LIMIT_PER_HOUR = 10

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

const clean = (v, max) => String(v ?? '').trim().slice(0, max)

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' }
  if (!SURVEY_OPEN) return json(403, { error: 'The survey is closed' })

  let body
  try { body = JSON.parse(event.body || '{}') } catch { return json(400, { error: 'Bad request' }) }

  const answers = body.answers && typeof body.answers === 'object' && !Array.isArray(body.answers) ? body.answers : null
  if (!answers) return json(400, { error: 'Missing answers' })

  const errors = validateAll(answers)
  if (Object.keys(errors).length) {
    return json(400, { error: `Please check question(s): ${Object.keys(errors).map(k => k.slice(1)).join(', ')}`, errors })
  }

  // Anti-spam: pretend success without writing, so bots get no signal.
  const tooFast = !body.form_started_at || (Date.now() - Number(body.form_started_at)) < MIN_FORM_SECONDS * 1000
  if (body.honeypot || tooFast) {
    console.warn(`national-survey-submit: discarded (honeypot=${!!body.honeypot}, tooFast=${tooFast})`)
    return json(200, { id: null })
  }

  const supabase = createClient(
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  const ip = event.headers['x-nf-client-connection-ip'] || event.headers['client-ip'] || 'unknown'
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const { count, error: countErr } = await supabase
    .from('survey_rate_limit')
    .select('id', { count: 'exact', head: true })
    .eq('ip', ip)
    .gte('submitted_at', oneHourAgo)
  if (countErr) {
    console.error('national-survey-submit: rate limit check failed:', countErr.message)
  } else if (count >= RATE_LIMIT_PER_HOUR) {
    return json(429, { error: 'Too many submissions from this connection — please try again later' })
  }

  const { data, error } = await supabase.from('survey_responses').insert({
    survey: SURVEY_SLUG,
    user_id: typeof body.user_id === 'string' && body.user_id ? body.user_id : null,
    answers: cleanAnswers(answers),
    contact_name: clean(answers.contact_name, 120) || null,
    contact_email: clean(answers.contact_email, 200).toLowerCase() || null,
    submission_source: 'web',
  }).select('id').single()
  if (error) {
    console.error('national-survey-submit insert:', error)
    return json(500, { error: 'Could not save your response — please try again.' })
  }

  const { error: logErr } = await supabase.from('survey_rate_limit').insert({ ip })
  if (logErr) console.error('national-survey-submit: rate limit log failed:', logErr.message)

  return json(200, { id: data.id })
}
