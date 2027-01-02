import { phoneRequirement } from '@/config/phone'
import { applicationsAreOn, maySeeWebhooks, mfaIsOn, personalAccessTokensAreOn } from '@/lib/access'
import { passwordsSignIn } from '@/lib/passwords'
import { socialLoginIsUsable } from '@/lib/socialProviders'

import type { ApiType } from '@test-project/api'

export type ProfileSection = {
  href:
    | '/profile/details'
    | '/profile/emails'
    | '/profile/phone'
    | '/profile/password'
    | '/profile/two-factor'
    | '/profile/sessions'
    | '/profile/connections'
    | '/profile/notifications'
    | '/profile/activity'
    | '/profile/notification-settings'
    | '/profile/settings'
    | '/profile/tokens'
    | '/profile/applications'
    | '/applications'
    | '/webhooks'
  group: 'activity' | 'account' | 'preferences' | 'developer'
}

/** The parts of the profile `me` has (undefined while the API can't say who they are: then nothing that needs their
 *  rights), in the order its navigation lists them: phone only while accounts have
 *  numbers, password only while one signs in, two-factor only while MFA is on, tokens and applications only while
 *  they are switched on. */
export function profileSections(me: ApiType<'User'> | undefined): ProfileSection[] {
  const sections: (ProfileSection | false)[] = [
    { href: '/profile/notifications', group: 'activity' },
    { href: '/profile/activity', group: 'activity' },
    { href: '/profile/details', group: 'account' },
    { href: '/profile/emails', group: 'account' },
    phoneRequirement() !== 'none' && { href: '/profile/phone', group: 'account' },
    passwordsSignIn() && { href: '/profile/password', group: 'account' },
    mfaIsOn() && { href: '/profile/two-factor', group: 'account' },
    { href: '/profile/sessions', group: 'account' },
    socialLoginIsUsable() && { href: '/profile/connections', group: 'account' },
    { href: '/profile/notification-settings', group: 'preferences' },
    { href: '/profile/settings', group: 'preferences' },
    personalAccessTokensAreOn() && { href: '/profile/tokens', group: 'developer' },
    applicationsAreOn(me) && { href: '/profile/applications', group: 'developer' },
    applicationsAreOn(me) && { href: '/applications', group: 'developer' },
    me !== undefined && maySeeWebhooks(me) && { href: '/webhooks', group: 'developer' },
  ]
  return sections.filter((section) => section !== false)
}
