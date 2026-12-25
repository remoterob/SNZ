import { describe, it, expect, vi, beforeEach } from 'vitest'
import { EMPTY_SIGNUP } from '../../src/lib/womensWorkshop'

const db = { open: true, recent: 0, insertError: null, inserted: [] }

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: { getUser: async (t) => ({ data: { user: t === 'good' ? { id: 'user-1' } : null } }) },
    from: (table) => ({
      select: () => table === 'workshops'
        ? { eq: () => ({ maybeSingle: async () => ({ data: { signups_open: db.open }, error: null }) }) }
        : { eq: () => ({ gte: async () => ({ count: db.recent, error: null }) }) },
      insert: async (row) => {
        if (table === 'workshop_signups') {
          if (db.insertError) return { error: db.insertError }
          db.inserted.push(row)
        }
        return { error: null }
      },
    }),
  }),
}))

const signup = {
  ...EMPTY_SIGNUP, full_name: 'Test Diver', dob: '1990-05-01', email: 'Test@Example.com', phone: '021 555 0100',
  skill_level: 'Beginner', safety_name: 'Sam', safety_phone: '021 555 0101', goals: 'First comp',
}

describe('womens-workshop-submit', () => {
  let handler
  beforeEach(async () => {
    Object.assign(db, { open: true, recent: 0, insertError: null, inserted: [] })
    ;({ handler } = await import('../../netlify/functions/womens-workshop-submit.mjs'))
  })
  const post = (body) => handler({ httpMethod: 'POST', headers: {}, body: JSON.stringify(body) })

  it('stores a valid signup and ignores a claimed user id', async () => {
    expect((await post({ signup, user_id: 'someone-else', access_token: 'bad' })).statusCode).toBe(200)
    expect(db.inserted[0]).toMatchObject({ email: 'test@example.com', user_id: null, guardian_name: null })
  })
  it('links a member whose login checks out', async () => {
    await post({ signup, access_token: 'good' })
    expect(db.inserted[0].user_id).toBe('user-1')
  })
  it('rejects an under 16 with no guardian attending', async () => {
    const res = await post({ signup: { ...signup, dob: '2012-01-01', guardian_name: 'P', guardian_phone: '0215550102', guardian_consent: true } })
    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.body).errors).toHaveProperty('guardian_attending')
    expect(db.inserted).toHaveLength(0)
  })
  it('drops bots, and refuses when closed, over the limit or already signed up', async () => {
    expect((await post({ signup, honeypot: 'x' })).statusCode).toBe(200)
    db.open = false
    expect((await post({ signup })).statusCode).toBe(403)
    db.open = true; db.recent = 20
    expect((await post({ signup })).statusCode).toBe(429)
    db.recent = 0; db.insertError = { code: '23505' }
    expect((await post({ signup })).statusCode).toBe(409)
    expect(db.inserted).toHaveLength(0)
  })
})

describe('womens-workshop-admin', () => {
  it('needs an admin login', async () => {
    process.env.ADMIN_TOKEN_SECRET = 'x'.repeat(32)
    const { handler } = await import('../../netlify/functions/womens-workshop-admin.mjs')
    const res = await handler({ httpMethod: 'POST', headers: {}, body: JSON.stringify({ action: 'list', adminToken: 'nope.nope' }) })
    expect(res.statusCode).toBe(401)
  })
})
