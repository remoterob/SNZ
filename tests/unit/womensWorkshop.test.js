import { describe, it, expect } from 'vitest'
import {
  EMPTY_SIGNUP, SIGNUP_CSV_COLUMNS, ageAtWorkshop, cleanSignup, needsGuardian, needsGuardianPresent,
  signupFromMember, validateSignup,
} from '../../src/lib/womensWorkshop'
import { toCSV } from '../../src/lib/csvExport'

const TODAY = '2026-12-26'
const adult = {
  ...EMPTY_SIGNUP, full_name: 'Test Diver', dob: '1990-05-01', email: 'Test@Example.com', phone: '021 555 0100',
  skill_level: 'Beginner', safety_name: 'Sam', safety_phone: '021 555 0101', goals: 'First comp',
}
const guardian = { guardian_name: 'Pat', guardian_phone: '021 555 0102', guardian_consent: true }
const keys = (s) => Object.keys(validateSignup(s, TODAY)).sort()

describe('age on the day', () => {
  it('turns over on the birthday', () => {
    expect(ageAtWorkshop('2009-01-20')).toBe(18)
    expect(ageAtWorkshop('2009-01-21')).toBe(17)
    expect(needsGuardian('2009-01-20')).toBe(false)
    expect(needsGuardian('2009-01-21')).toBe(true)
    expect(needsGuardianPresent('2011-01-20')).toBe(false)
    expect(needsGuardianPresent('2011-01-21')).toBe(true)
  })
  it('rejects dates that are not real', () => {
    expect(ageAtWorkshop('2010-02-30')).toBe(null)
    expect(ageAtWorkshop('')).toBe(null)
  })
})

describe('validateSignup', () => {
  it('accepts a complete adult', () => expect(keys(adult)).toEqual([]))
  it('requires every field when blank', () => {
    expect(keys(EMPTY_SIGNUP)).toEqual(['dob', 'email', 'full_name', 'goals', 'phone', 'safety_name', 'safety_phone', 'skill_level'])
  })
  it('rejects a future date of birth and an unknown skill level', () => {
    expect(keys({ ...adult, dob: '2026-12-27', skill_level: 'Pro' })).toEqual(['dob', 'skill_level'])
  })
  it('needs consent at 16 and 17, but not attendance', () => {
    expect(keys({ ...adult, dob: '2010-01-01' })).toEqual(['guardian_consent', 'guardian_name', 'guardian_phone'])
    expect(keys({ ...adult, ...guardian, dob: '2010-01-01' })).toEqual([])
  })
  it('needs a guardian there under 16', () => {
    expect(keys({ ...adult, ...guardian, dob: '2012-01-01' })).toEqual(['guardian_attending'])
    expect(keys({ ...adult, ...guardian, guardian_attending: true, dob: '2012-01-01' })).toEqual([])
  })
  it('copes with missing or odd input', () => {
    expect(keys(null).length).toBe(8)
    expect(keys({ ...adult, ...guardian, dob: '2010-01-01', guardian_consent: 'yes' })).toEqual(['guardian_consent'])
  })
})

describe('cleanSignup', () => {
  it('drops unknown fields, lowercases email and clears guardian details for adults', () => {
    const c = cleanSignup({ ...adult, ...guardian, user_id: 'x' })
    expect(c).not.toHaveProperty('user_id')
    expect(c.email).toBe('test@example.com')
    expect(c.guardian_name).toBe('')
    expect(c.guardian_consent).toBe(false)
  })
})

describe('signupFromMember', () => {
  it('maps the member profile', () => {
    expect(signupFromMember({
      name: 'A', dob: '1990-01-01', email: 'a@b.nz', phone: '1', experience: 'Elite', emergency_contact: 'E', emergency_phone: '2',
    })).toEqual({ full_name: 'A', dob: '1990-01-01', email: 'a@b.nz', phone: '1', skill_level: 'Elite', safety_name: 'E', safety_phone: '2' })
  })
  it('falls back to the login email and blanks', () => {
    const s = signupFromMember(null, { user: { email: 'x@y.nz' } })
    expect(s.email).toBe('x@y.nz')
    expect(s.skill_level).toBe('')
  })
})

describe('CSV', () => {
  it('neutralises formulas but keeps +64 numbers', () => {
    const csv = toCSV([{ ...adult, created_at: '2026-12-26T00:00:00Z', goals: '=HYPERLINK("x")', phone: '+64 21 555 0100' }], SIGNUP_CSV_COLUMNS)
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`)
    expect(csv).toContain(',+64 21 555 0100,')
  })
})
