import type { Browser } from '@playwright/test'
import { expect, test } from '@playwright/test'

import { ADMIN, SUPERUSER_PASSWORD, act, confirming, signInToAdmin } from '../helpers'

const NAME = 'Browser test domains'

async function removeList(browser: Browser) {
  const page = await signInToAdmin(browser)
  await page.goto(`${ADMIN}/email-domains`)
  await expect(page.getByRole('heading', { level: 1, name: 'Email domains' })).toBeVisible()
  const list = page.getByRole('link', { name: NAME })
  if (await list.isVisible()) {
    await list.click()
    const gone = page.getByText('List deleted.', { exact: true })
    const remove = page.getByRole('button', { name: 'Delete' })
    await act(page, SUPERUSER_PASSWORD, () => confirming(page, remove, 'Delete'), gone)
  }
  await page.context().close()
}

test.afterEach(async ({ browser }) => {
  await removeList(browser)
})

test('staff list a domain, and the page says it is not used yet', async ({ browser }) => {
  const admin = await signInToAdmin(browser)
  await admin.goto(`${ADMIN}/email-domains/new`)
  const listed = admin.getByRole('row', { name: new RegExp(NAME) })
  await act(
    admin,
    SUPERUSER_PASSWORD,
    async () => {
      await admin.getByLabel('Name').fill(NAME)
      await admin.getByLabel('Domains', { exact: true }).fill('throwaway.example # ours\n@other.example')
      await admin.getByRole('button', { name: 'Create' }).click()
    },
    listed
  )
  await expect(listed.getByRole('cell', { name: '2', exact: true })).toBeVisible()
  await expect(admin.getByText(/^Temporary addresses are let in at the moment/)).toBeVisible()
  await admin.context().close()
})
