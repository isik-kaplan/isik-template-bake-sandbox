import { echoKeys } from '@/__tests__/support/translate'
import {
  type Activity,
  activityChanges,
  activityDetail,
  activityParts,
  activityTitle,
  isAboutSecurity,
} from '@/lib/activity'

import { describe, expect, it } from 'vitest'

const event = (part: string, action: string, rest: Partial<Activity> = {}) =>
  ({ part, action, about: null, changes: null, ...rest }) as Activity
const titled = (...of: Parameters<typeof event>) => activityTitle(event(...of), echoKeys)
const detailed = (...of: Parameters<typeof event>) => activityDetail(event(...of), echoKeys)

describe('activityTitle', () => {
  it.each([
    ['user', 'insert', 'profileHistoryActionInsert'],
    ['user', 'update', 'profileHistoryActionUpdate'],
    ['email', 'insert', 'activityEmailInsert'],
    ['email', 'delete', 'activityEmailDelete'],
    ['second_factor', 'insert', 'activitySecondFactorInsert'],
    ['second_factor', 'delete', 'activitySecondFactorDelete'],
    ['connection', 'insert', 'activityConnectionInsert'],
    ['connection', 'delete', 'activityConnectionDelete'],
    ['session', 'insert', 'activitySessionInsert'],
    ['session', 'delete', 'activitySessionDelete'],
    ['token', 'insert', 'activityTokenInsert'],
    ['token', 'update', 'activityTokenUpdate'],
    ['token', 'delete', 'activityTokenDelete'],
    ['application', 'insert', 'activityApplicationInsert'],
    ['application', 'delete', 'activityApplicationDelete'],
    ['support_session', 'insert', 'activitySupportSessionInsert'],
    ['support_session', 'update', 'activitySupportSessionUpdate'],
  ])('says what %s %s was', (part, action, key) => {
    expect(titled(part, action)).toBe(`auth:${key}`)
  })

  it.each([
    [{ primary: [false, true], verified: [false, true] }, 'activityEmailPrimary'],
    [{ verified: [false, true] }, 'activityEmailConfirmed'],
    [{ primary: [true, false] }, 'activityEmailUpdate'],
    [{ verified: [true, false] }, 'activityEmailUpdate'],
    [null, 'activityEmailUpdate'],
  ])('tells an address changed by %j from another', (changes, key) => {
    expect(titled('email', 'update', { changes })).toBe(`auth:${key}`)
  })

  it.each([
    [{ approval: ['pending', 'approved'] }, 'activityApplicationApproved'],
    [{ approval: ['approved', 'withdrawn'] }, 'activityApplicationWithdrawn'],
    [{ approval: ['approved', 'disabled'] }, 'activityApplicationUpdate'],
    [{ name: ['a', 'b'] }, 'activityApplicationUpdate'],
  ])('tells an application changed by %j from another', (changes, key) => {
    expect(titled('application', 'update', { changes })).toBe(`auth:${key}`)
  })

  it.each([
    ['yours', 'insert'],
    ['session', 'update'],
  ])('says something changed for %s %s, which has no words', (part, action) => {
    expect(titled(part, action)).toBe('auth:notificationSomethingChanged')
  })
})

describe('activityChanges', () => {
  const changed = (part: string, changes: object | null, action = 'update') =>
    activityChanges(event(part, action, { changes } as never), echoKeys, (at) => `moment of ${at}`)

  it('says what each value was and became, as a reader says it', () => {
    const changes = {
      first_name: [null, 'Ada'],
      language: ['en', 'de'],
      is_staff: [false, true],
      last_login: ['', '2001-01-02T03:04:05Z'],
      password: null,
      constructor: ['a', 7],
      updated_at: [1, 2],
    }
    expect(changed('user', changes)).toEqual([
      { field: 'first_name', label: 'auth:profileDetailsFirstNameLabel', old: '', new: 'Ada' },
      { field: 'language', label: 'auth:profileHistoryFieldLanguage', old: 'English', new: 'Deutsch' },
      {
        field: 'is_staff',
        label: 'auth:profileHistoryFieldStaff',
        old: 'auth:personSettingNo',
        new: 'auth:personSettingYes',
      },
      {
        field: 'last_login',
        label: 'auth:profileHistoryFieldLastLogin',
        old: '',
        new: 'moment of 2001-01-02T03:04:05Z',
      },
      { field: 'password', label: 'auth:profileHistoryFieldPassword', old: '', new: '' },
      { field: 'constructor', label: 'constructor', old: 'a', new: '7' },
    ])
  })

  it('names only what has words elsewhere, and nothing for anything but an update', () => {
    expect(changed('application', { name: ['a', 'b'], approval: ['pending', 'approved'] })).toEqual([
      { field: 'name', label: 'auth:activityFieldName', old: 'a', new: 'b' },
    ])
    expect(changed('application', null)).toEqual([])
    expect(changed('user', { first_name: ['', 'Ada'] }, 'insert')).toEqual([])
  })
})

describe('isAboutSecurity', () => {
  it.each([
    ['second_factor', null, true],
    ['support_session', null, true],
    ['session', null, false],
    ['email', { email: ['a', 'b'] }, false],
    ['user', null, false],
    ['user', { first_name: ['', 'Ada'] }, false],
    ['user', { password: null }, true],
    ['user', { email: ['a', 'b'] }, true],
  ])('tells %s changing %j', (part, changes, expected) => {
    expect(isAboutSecurity({ part, changes } as never)).toBe(expected)
  })
})

describe('activityDetail', () => {
  it('names a browser, or says it does not know it', () => {
    expect(detailed('session', 'insert', { about: 'Mozilla/5.0 (Macintosh; Mac OS X) Firefox/130.0' })).toBe(
      'Firefox on macOS'
    )
    expect(detailed('session', 'insert')).toBe('auth:profileSessionsUnknownDevice')
  })

  it.each([
    ['totp', 'auth:activityFactorTotp'],
    ['webauthn', 'auth:activityFactorWebauthn'],
    ['recovery_codes', 'auth:activityFactorRecoveryCodes'],
    ['yours', 'yours'],
    [null, null],
  ])('names the second factor %s', (about, words) => {
    expect(detailed('second_factor', 'insert', { about })).toBe(words)
  })

  it('writes a provider as a name', () => {
    expect(detailed('connection', 'insert', { about: 'google' })).toBe('Google')
    expect(detailed('connection', 'insert')).toBeNull()
  })

  it('keeps anything else as it is called', () => {
    expect(detailed('email', 'insert', { about: 'ada@example.test' })).toBe('ada@example.test')
  })
})

describe('activityParts', () => {
  it('words each part differently', () => {
    const words = Object.values(activityParts(echoKeys))
    expect(new Set(words).size).toBe(words.length)
    expect(activityParts(echoKeys)).toMatchObject({
      user: 'auth:activityPartUser',
      email: 'auth:activityPartEmail',
      second_factor: 'auth:activityPartSecondFactor',
      connection: 'auth:activityPartConnection',
      session: 'auth:activityPartSession',
      token: 'auth:activityPartToken',
      application: 'auth:activityPartApplication',
      support_session: 'auth:activityPartSupportSession',
    })
  })
})
