// Emails are matched case-insensitively: a member who signed up as
// "Jo@example.com" must still be found when an admin types "jo@example.com".

export function normaliseEmail(email) {
  return (email || '').trim().toLowerCase()
}

// An ilike pattern that matches exactly this email, ignoring case. The ilike
// wildcards (% and _) and the escape char are escaped, so an underscore in an
// address can't match some other address.
export function emailIlikePattern(email) {
  return normaliseEmail(email).replace(/[%_\\]/g, '\\$&')
}
