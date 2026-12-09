import { describe, it, expect } from 'vitest'
import { normaliseEmail, emailIlikePattern } from '../../src/lib/email.js'

describe('email helpers', () => {
  it('normalises case and whitespace', () => {
    expect(normaliseEmail('  Jo@Example.co.nz ')).toBe('jo@example.co.nz')
    expect(normaliseEmail(null)).toBe('')
  })
  it('escapes ilike wildcards', () => {
    expect(emailIlikePattern('Some_One%x@a.nz')).toBe('some\\_one\\%x@a.nz')
    expect(emailIlikePattern('a\\b@c.nz')).toBe('a\\\\b@c.nz')
  })
})
