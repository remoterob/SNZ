// Women's Competition Strategy Workshop: event details, form rules and CSV
// columns. Shared by the page, the admin screen and the Netlify functions, so
// the browser and server always apply the same validation.

export const WORKSHOP_SLUG = 'womens-strategy-2027'
export const WORKSHOP_TITLE = "Women's Competition Strategy Workshop"
export const WORKSHOP_DATE = '2027-01-20'
export const WORKSHOP_DATE_LABEL = 'Wednesday 20 January 2027'
export const WORKSHOP_PATH = '/women'

// Already public on the hub carousel. Swap this one line to change the photo.
export const WORKSHOP_PHOTO =
  'https://zodqgekuackcrqyzluoo.supabase.co/storage/v1/object/public/snz-media/carousel/1777839356941.jpg'

export const WORKSHOP_TOPICS = [
  'Competition planning & comp day prep',
  'Understanding the rules',
  'Diving effectively as a pair',
  'Scouting areas & reading the grounds',
  'Target fish species tips',
]

// Same options as the member profile, so a member's level prefills.
export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Experienced', 'Elite']

export const EMPTY_SIGNUP = {
  full_name: '', dob: '', email: '', phone: '', skill_level: '',
  safety_name: '', safety_phone: '', goals: '',
  guardian_name: '', guardian_phone: '', guardian_consent: false, guardian_attending: false,
}

const LIMITS = {
  full_name: 120, dob: 10, email: 200, phone: 40, skill_level: 40,
  safety_name: 120, safety_phone: 40, goals: 2000, guardian_name: 120, guardian_phone: 40,
}

// Form values from a member's profile. Blank where the profile has nothing.
export function signupFromMember(member, session) {
  return {
    full_name: member?.name || '',
    dob: member?.dob || '',
    email: member?.email || session?.user?.email || '',
    phone: member?.phone || '',
    skill_level: SKILL_LEVELS.includes(member?.experience) ? member.experience : '',
    safety_name: member?.emergency_contact || '',
    safety_phone: member?.emergency_phone || '',
  }
}

function isRealDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false
  const d = new Date(`${s}T00:00:00Z`)
  return !isNaN(d) && d.toISOString().slice(0, 10) === s
}

// Age on the day of the workshop, or null if the date isn't usable.
export function ageAtWorkshop(dob) {
  if (!isRealDate(dob)) return null
  const [y, m, d] = dob.split('-').map(Number)
  const [wy, wm, wd] = WORKSHOP_DATE.split('-').map(Number)
  return wy - y - (wm < m || (wm === m && wd < d) ? 1 : 0)
}

export const needsGuardian = (dob) => { const a = ageAtWorkshop(dob); return a !== null && a < 18 }
export const needsGuardianPresent = (dob) => { const a = ageAtWorkshop(dob); return a !== null && a < 16 }

// Trimmed, length-capped, known fields only. Guardian details are dropped for adults.
export function cleanSignup(raw) {
  const out = {}
  for (const [k, max] of Object.entries(LIMITS)) out[k] = String(raw?.[k] ?? '').trim().slice(0, max)
  out.email = out.email.toLowerCase()
  const minor = needsGuardian(out.dob)
  if (!minor) { out.guardian_name = ''; out.guardian_phone = '' }
  out.guardian_consent = minor && raw?.guardian_consent === true
  out.guardian_attending = needsGuardianPresent(out.dob) && raw?.guardian_attending === true
  return out
}

const isPhone = (s) => (s.match(/\d/g) || []).length >= 7

// { field: message } for everything that needs fixing.
export function validateSignup(raw, today = new Date().toISOString().slice(0, 10)) {
  const s = cleanSignup(raw)
  const e = {}
  if (!s.full_name) e.full_name = 'Please enter your name.'
  if (!isRealDate(s.dob) || s.dob < '1900-01-01' || s.dob > today) e.dob = 'Please enter a valid date of birth.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) e.email = 'Please enter a valid email address.'
  if (!isPhone(s.phone)) e.phone = 'Please enter a phone number.'
  if (!SKILL_LEVELS.includes(s.skill_level)) e.skill_level = 'Please choose a skill level.'
  if (!s.safety_name) e.safety_name = 'Please enter a safety contact.'
  if (!isPhone(s.safety_phone)) e.safety_phone = 'Please enter a phone number for your safety contact.'
  if (!s.goals) e.goals = "Please tell us what you'd like to get out of the session."
  if (!e.dob && needsGuardian(s.dob)) {
    if (!s.guardian_name) e.guardian_name = "Please enter a parent or guardian's name."
    if (!isPhone(s.guardian_phone)) e.guardian_phone = "Please enter a parent or guardian's phone number."
    if (!s.guardian_consent) e.guardian_consent = 'A parent or guardian needs to agree.'
    if (needsGuardianPresent(s.dob) && !s.guardian_attending) {
      e.guardian_attending = 'Under 16s need a parent or guardian there on the day.'
    }
  }
  return e
}

// This form is public, so stop typed text running as a formula in Excel.
// Phone numbers like +64 21… are left alone.
const safeCell = (v) => {
  const s = String(v ?? '')
  return /^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !/^\+?[\d\s()-]+$/.test(s)) ? `'${s}` : s
}

export const SIGNUP_CSV_COLUMNS = [
  { label: 'Signed up', value: r => new Date(r.created_at).toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland' }) },
  ...[
    ['Name', 'full_name'], ['Date of birth', 'dob'],
  ].map(([label, k]) => ({ label, value: r => safeCell(r[k]) })),
  { label: 'Age on the day', value: r => ageAtWorkshop(r.dob) ?? '' },
  ...[
    ['Email', 'email'], ['Phone', 'phone'], ['Skill level', 'skill_level'],
    ['Safety contact', 'safety_name'], ['Safety contact phone', 'safety_phone'],
    ['Goals', 'goals'],
    ['Parent/guardian', 'guardian_name'], ['Parent/guardian phone', 'guardian_phone'],
  ].map(([label, k]) => ({ label, value: r => safeCell(r[k]) })),
  { label: 'Guardian consent', value: r => (needsGuardian(r.dob) ? (r.guardian_consent ? 'Yes' : 'No') : '') },
  { label: 'Guardian attending', value: r => (needsGuardianPresent(r.dob) ? (r.guardian_attending ? 'Yes' : 'No') : '') },
  { label: 'Signed in as member', value: r => (r.user_id ? 'Yes' : 'No') },
]
