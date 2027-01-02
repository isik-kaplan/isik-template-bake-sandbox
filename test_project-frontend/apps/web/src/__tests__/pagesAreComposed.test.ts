import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// docs/frontend.md says what to use instead.

function sources(directory: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter((path) => path.endsWith('.tsx'))
    .map((path) => join(directory, path))
}

const holding = (paths: string[], pattern: RegExp) => paths.filter((path) => pattern.test(readFileSync(path, 'utf8')))

// Each asks for something small of its own, or something no shared piece can keep: a secret, or a file.
const ASKS_THE_API_ITSELF = [
  'app/Filters/DayRangeFilter',
  'app/Filters/RemoteFilter',
  'app-admin/PeopleExport',
  'app-admin/UploadAttachmentButton',
  'app-auth/ConsentSignOut',
  'app-auth/LanguageSwitcher',
  'app-auth/LogoutButton',
  'app-auth/ProfilePhoto',
  'app-auth/ProveSetPasswordByEmail',
  'app-auth/SecondFactorBanner',
  'app-invitations/InvitationAnswer',
  'app-legal/AgreementQuestion',
  'app-people/ManageUserForm',
  'app-search/CommandPalette',
]
  .map((name) => `src/components/${name}.tsx`)
  .sort()

describe('a page', () => {
  it('leaves tables, filters and the links to other pages to listPage', () => {
    const pages = sources('src/app')
    expect(pages.length).toBeGreaterThan(40)
    expect(holding(pages, /base\/table'|ListTable'|SortableHeader'|ResourceFilters'|ResourcePaginator'/)).toEqual([])
  })
})

describe('a component', () => {
  it('leaves asking the API to an act or a hook, so it says only how it looks', () => {
    const asking = holding(sources('src/components'), /\b(createApi|createAuthApi|new AuthApi)\(/)
    // One that no longer asks comes off the list.
    expect(asking.sort()).toEqual(ASKS_THE_API_ITSELF)
  })
})
