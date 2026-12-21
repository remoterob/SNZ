import { test, expect } from '@playwright/test'
const userId = '11111111-1111-4111-8111-111111111111'
const session = { access_token: 'test-token', refresh_token: 'test-refresh', expires_at: 4102444800, expires_in: 3600, token_type: 'bearer', user: { id: userId, email: 'member@example.test' } }
async function mockMember(page, member) {
  await page.addInitScript((value) => localStorage.setItem('sb-127-auth-token', JSON.stringify(value)), session)
  await page.route('**/rest/v1/members*', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(member) }))
}
test('Hub panel links to the sign-in gate for direct and panel access', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Sea Temperature', { exact: true }).click()
  await expect(page).toHaveURL(/\/sea-temperature$/)
  await expect(page.getByText('Sign in with a paid-up SNZ membership to view sea temperatures.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Sign in with a paid-up SNZ membership to view sea temperatures.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Sea-surface temperature' })).toHaveCount(0)
})
for (const [name, member] of [
  ['unpaid', { id: userId, membership_status: 'active', payment_status: 'pending' }],
  ['inactive', { id: userId, membership_status: 'inactive', payment_status: 'paid' }],
  ['wrong member', { id: '22222222-2222-4222-8222-222222222222', membership_status: 'active', payment_status: 'paid' }],
  ['missing member', null],
]) {
  test(`${name} cannot access the direct URL`, async ({ page }) => {
    await mockMember(page, member)
    await page.goto('/sea-temperature')
    await expect(page.getByRole('heading', { name: 'Paid-up membership required' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Sea-surface temperature' })).toHaveCount(0)
  })
}
test('paid-up active member can access the direct URL', async ({ page }) => {
  await mockMember(page, { id: userId, membership_status: 'active', payment_status: 'paid' })
  await page.goto('/sea-temperature')
  await expect(page.getByRole('heading', { name: 'Sea-surface temperature' })).toBeVisible()
})
