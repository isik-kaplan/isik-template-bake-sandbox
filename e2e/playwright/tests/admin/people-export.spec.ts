import { readFile } from 'node:fs/promises'

import { expect, test } from '@playwright/test'

import { ADMIN, SUPERUSER, signInToAdmin } from '../helpers'

test('the people found are exported in the background, downloaded, and the run is on record', async ({ browser }) => {
  const page = await signInToAdmin(browser)
  await page.goto(`${ADMIN}/people?search=${encodeURIComponent(SUPERUSER)}`)
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  await page.getByRole('button', { name: 'Person', exact: true }).click()
  await page.getByRole('checkbox', { name: 'Username' }).check()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('columnheader', { name: 'Username' }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Export 1 person' }).click()

  // The worker makes it, and the page follows by itself.
  const file = page.getByRole('status').getByText('Download the file')
  await expect(file).toBeVisible({ timeout: 30_000 })
  const downloading = page.waitForEvent('download')
  await file.click()
  const download = await downloading
  expect(download.suggestedFilename()).toMatch(/^people-\d{4}-\d\d-\d\d\.csv$/)
  const lines = (await readFile(await download.path(), 'utf8')).replace('\ufeff', '').trim().split(/\r?\n/)
  expect(lines).toEqual(['Username', SUPERUSER])

  await page.getByRole('link', { name: 'Exports of people' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Exports of people' })).toBeVisible()
  await page.goto(`${ADMIN}/task-runs?task=people.export`)
  await expect(page.getByRole('row').filter({ hasText: 'Done' }).first()).toBeVisible()
  await page.context().close()
})
