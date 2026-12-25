// Netlify Function: sign up for the Women's Competition Strategy Workshop.
//
// Open to everyone, with or without an SNZ login. workshop_signups has no
// client RLS policies (migration 052), so this is the only write path.
// Anti-spam mirrors national-survey-submit.mjs: honeypot and per-IP limit.

import { createClient } from '@supabase/supabase-js'
import { WORKSHOP_SLUG, cleanSignup, validateSignup } from '../../src/lib/womensWorkshop.js'

const RATE_LIMIT_PER_HOUR = 20 // generous: a club may sign up from one connection

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' }

  let body
  try { body = JSON.parse(event.body || '{}') } catch { return json(400, { error: 'Bad request' }) }
  if (!body || typeof body !== 'object') return json(400, { error: 'Bad request' })

  // Pretend success without writing, so bots get no signal.
  if (body.honeypot) return json(200, { ok: true })

  const errors = validateSignup(body.signup)
  if (Object.keys(errors).length) return json(400, { error: 'Please check the highlighted answers.', errors })

  const supabase = createClient(
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  const { data: workshop, error: wsErr } = await supabase
    .from('workshops').select('signups_open').eq('slug', WORKSHOP_SLUG).maybeSingle()
  if (wsErr) {
    console.error('womens-workshop-submit workshop:', wsErr.message)
    return json(500, { error: 'Could not save your signup. Please try again.' })
  }
  if (!workshop?.signups_open) return json(403, { error: 'Signups are closed.' })

  const ip = event.headers['x-nf-client-connection-ip'] || event.headers['client-ip'] || 'unknown'
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const { count, error: countErr } = await supabase
    .from('workshop_rate_limit').select('id', { count: 'exact', head: true })
    .eq('ip', ip).gte('submitted_at', oneHourAgo)
  if (countErr) console.error('womens-workshop-submit rate limit:', countErr.message)
  else if (count >= RATE_LIMIT_PER_HOUR) {
    return json(429, { error: 'Too many signups from this connection. Please try again later.' })
  }
  const { error: logErr } = await supabase.from('workshop_rate_limit').insert({ ip })
  if (logErr) console.error('womens-workshop-submit rate limit log:', logErr.message)

  // Link to the member only when their login token checks out.
  let userId = null
  if (typeof body.access_token === 'string' && body.access_token) {
    const { data } = await supabase.auth.getUser(body.access_token)
    userId = data?.user?.id || null
  }

  const s = cleanSignup(body.signup)
  const { error } = await supabase.from('workshop_signups').insert({
    ...s,
    guardian_name: s.guardian_name || null,
    guardian_phone: s.guardian_phone || null,
    workshop_slug: WORKSHOP_SLUG,
    user_id: userId,
  })
  if (error?.code === '23505') return json(409, { error: "You're already signed up with this name and email." })
  if (error) {
    console.error('womens-workshop-submit insert:', error.message)
    return json(500, { error: 'Could not save your signup. Please try again.' })
  }
  return json(200, { ok: true })
}
