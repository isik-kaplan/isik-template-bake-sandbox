import { CONFIG } from '@/config/public'

import type { ApiType } from '@test-project/api'

type Me = ApiType<'User'>

/** Whether there are applications here at all - the backend's OAUTH_PROVIDER__MODE, as it answers for `me`. */
export function applicationsAreOn(me: Me | undefined): boolean {
  return me?.applications_on === true
}

/** Whether people may make personal access tokens - the backend's PERSONAL_ACCESS_TOKENS__ENABLED. */
export function personalAccessTokensAreOn(): boolean {
  return CONFIG.PERSONAL_ACCESS_TOKENS.ENABLED
}

/** Whether anybody may be invited - the backend's INVITATIONS__ENABLED. */
export function invitationsAreOn(): boolean {
  return CONFIG.INVITATIONS.ENABLED
}

/** Holders of `invitations:issue:invitation` - the backend's MayIssueInvitations, for a change. */
export function mayInvite(me: Me): boolean {
  return invitationsAreOn() && (me.is_superuser || me.permissions.includes('invitations:issue:invitation'))
}

/** Staff read the invitations without the permission to send one. */
export function maySeeInvitations(me: Me): boolean {
  return invitationsAreOn() && (me.is_staff || mayInvite(me))
}

/** Holders of `invitations:issue:public_invitation` - the backend's MayIssueJoinLinks, for a change. */
export function mayMakeJoinLinks(me: Me): boolean {
  return invitationsAreOn() && (me.is_superuser || me.permissions.includes('invitations:issue:public_invitation'))
}

/** Staff read the join links without the permission to make one. */
export function maySeeJoinLinks(me: Me): boolean {
  return invitationsAreOn() && (me.is_staff || mayMakeJoinLinks(me))
}

/** Whether people are asked for a second factor at all - the backend's MFA__ENABLED. */
export function mfaIsOn(): boolean {
  return CONFIG.MFA.ENABLED
}

/** Whether `me` may sign in as `person` - the backend's MayImpersonate and the plain half of its refusals: never
 *  themselves, the deactivated or a superuser. Whom else they may not, the backend says before asking for proof. */
export function mayImpersonate(me: Me, person: ApiType<'ManagedUser'>): boolean {
  return (
    CONFIG.IMPERSONATION.ENABLED &&
    me.permissions.includes('users:impersonate:user') &&
    person.id !== me.id &&
    person.is_active === true &&
    person.is_superuser !== true
  )
}

/** Who reads everybody's account - the backend's `may_see_every_account`, for a person in a session. */
export function maySeePeople(me: Me): boolean {
  return me.is_staff || me.permissions.includes('users:manage:user')
}

/** Holders of `users:manage:user` - the backend's MayManageUsers, for a change. */
export function mayManagePeople(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('users:manage:user')
}

/** Holders of `users:delete:user` - the backend's MayDeleteUsers, before its refusals. */
export function mayDeletePeople(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('users:delete:user')
}

/** Whether `me` may delete `person`'s account - MayDeleteUsers and its refusals: never their own, and a superuser's
 *  only by a superuser. */
export function mayDeletePerson(me: Me, person: ApiType<'ManagedUser'>): boolean {
  return mayDeletePeople(me) && person.id !== me.id && (person.is_superuser !== true || me.is_superuser)
}

/** Whether `me` may have a copy of `person`'s data prepared for them - the backend's MayExportForPeople and its
 *  refusals: never their own, nor one for somebody who can't sign in to download it. */
export function mayExportFor(me: Me, person: ApiType<'ManagedUser'>): boolean {
  return (
    (me.is_superuser || me.permissions.includes('users:export:user')) &&
    person.id !== me.id &&
    person.is_active === true
  )
}

/** Whether `me` may take down `person`'s photo - the backend's MayManageUsers and its refusal: a superuser's only by
 *  a superuser. Their own is theirs to change on their profile. */
export function mayRemovePhoto(me: Me, person: ApiType<'ManagedUser'>): boolean {
  return mayManagePeople(me) && person.id !== me.id && (person.is_superuser !== true || me.is_superuser)
}

/** Superusers, while there are applications - the backend's MayReviewApplications. */
export function mayReviewApplications(me: Me): boolean {
  return me.is_superuser && applicationsAreOn(me)
}

/** Holders of `users:manage:site_settings` - the backend's MayManageSiteSettings, for a change. */
export function mayChangeSiteSettings(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('users:manage:site_settings')
}

/** Staff keep the read they had without the permission to change anything. */
export function maySeeSiteSettings(me: Me): boolean {
  return me.is_staff || mayChangeSiteSettings(me)
}

/** Holders of `scheduling:manage:scheduled_task` - the backend's MayManageScheduledTasks, for an act. */
export function mayRunScheduledTasks(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('scheduling:manage:scheduled_task')
}
/** Holders of `users:export:people` who see everybody: the rest would export themselves alone. */
export function mayExportPeople(me: Me): boolean {
  return maySeePeople(me) && (me.is_superuser || me.permissions.includes('users:export:people'))
}
/** Holders of `tasks:view:task_run` - the backend's MAY_SEE. */
export function maySeeTaskRuns(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('tasks:view:task_run')
}

/** Holders of `notifications:manage:notice_policy` - the backend's MayManageNoticePolicies, for a change. */
export function mayChangeNoticePolicies(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('notifications:manage:notice_policy')
}

/** Staff see the kinds without the permission to change who gets them. */
export function maySeeNoticePolicies(me: Me): boolean {
  return me.is_staff || mayChangeNoticePolicies(me)
}

/** Holders of `notifications:send:one_off_notice` - the backend's MaySendOneOffNotices, for a change. */
export function maySendOneOffNotices(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('notifications:send:one_off_notice')
}

/** Holders of `notifications:force:one_off_notice`, whose notices also reach people who turned such notices off. */
export function mayForceOneOffNotices(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('notifications:force:one_off_notice')
}

/** Staff see what was sent, and to whom, without the permission to send. */
export function maySeeOneOffNotices(me: Me): boolean {
  return me.is_staff || maySendOneOffNotices(me)
}

/** Staff see the tasks without the permission to act on them. */
export function maySeeScheduledTasks(me: Me): boolean {
  return me.is_staff || mayRunScheduledTasks(me)
}

/** Holders of `documents:manage:legal` - the backend's MayManageDocuments, for a change. */
export function mayManageDocuments(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('documents:manage:legal')
}

/** Staff read every version, drafts included, without the permission to change one. */
export function maySeeDocuments(me: Me): boolean {
  return me.is_staff || mayManageDocuments(me)
}

/** Holders of `attachments:manage:attachment` - the backend's MayManageAttachments, for a change - while
 *  attachments are on at all. */
export function mayManageAttachments(me: Me): boolean {
  return CONFIG.ATTACHMENTS.ENABLED && (me.is_superuser || me.permissions.includes('attachments:manage:attachment'))
}

/** Staff read every file and library without the permission to change one, while attachments are on. */
export function maySeeAttachments(me: Me): boolean {
  return CONFIG.ATTACHMENTS.ENABLED && (me.is_staff || mayManageAttachments(me))
}

/** Changing a group is a grant to everybody in it - the backend's may_grant. */
export function mayChangeGroups(me: Me): boolean {
  return me.is_superuser || (me.is_staff && me.permissions.includes('users:grant:rights'))
}

/** Staff, superusers and holders of `features:grant:feature` - the backend's MayGrantFeatures, for reading. */
export function maySeeFeatures(me: Me): boolean {
  return me.is_staff || me.is_superuser || me.permissions.includes('features:grant:feature')
}

/** Holders of `features:grant:feature` - the backend's MayGrantFeatures, for a grant, a revoke, a force. */
export function mayGrantFeatures(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('features:grant:feature')
}

/** Staff and superusers. */
export function isStaff(me: Me): boolean {
  return me.is_staff || me.is_superuser
}

/** Staff, and whoever manages accounts, while there are tokens - the backend's MayRevokeTokens, for reading. */
export function maySeeEveryToken(me: Me): boolean {
  return personalAccessTokensAreOn() && (isStaff(me) || me.permissions.includes('users:manage:user'))
}

/** Whoever manages accounts - the backend's MayRevokeTokens, for a revoke. */
export function mayRevokeTokens(me: Me): boolean {
  return me.is_superuser || me.permissions.includes('users:manage:user')
}

/** Holders of `billing:view:store_event`, while billing is on - the backend's MaySeeStoreEvents. */
export function maySeeStoreEvents(me: Me): boolean {
  return CONFIG.BILLING.ENABLED && (me.is_superuser || me.permissions.includes('billing:view:store_event'))
}

/** Holders of `billing:retry:store_event`, while billing is on - the backend's MayRetryStoreEvents. */
export function mayRetryStoreEvents(me: Me): boolean {
  return CONFIG.BILLING.ENABLED && (me.is_superuser || me.permissions.includes('billing:retry:store_event'))
}

/** Staff, while support may sign in as people at all - the backend's StaffOnly on support sessions. */
export function maySeeSupportSessions(me: Me): boolean {
  return CONFIG.IMPERSONATION.ENABLED && isStaff(me)
}

/** Whoever has any part of the admin to see. */
export function mayEnterAdmin(me: Me): boolean {
  return (
    maySeePeople(me) ||
    mayReviewApplications(me) ||
    maySeeSiteSettings(me) ||
    maySeeScheduledTasks(me) ||
    maySeeTaskRuns(me) ||
    maySeeNoticePolicies(me) ||
    maySeeOneOffNotices(me) ||
    maySeeDocuments(me) ||
    maySeeAttachments(me) ||
    maySeeStoreEvents(me) ||
    maySeeFeatures(me) ||
    maySeeEveryWebhook(me)
  )
}

/** Whether there are webhooks at all - the backend's WEBHOOKS__ENABLED. */
export function webhooksAreOn(): boolean {
  return CONFIG.WEBHOOKS.ENABLED
}

/** Anybody signed in, while there are webhooks: each person's endpoints receive only their own notices. */
export function mayChangeWebhooks(_me: Me): boolean {
  return webhooksAreOn()
}

export function maySeeWebhooks(_me: Me): boolean {
  return webhooksAreOn()
}

/** Staff, while there are webhooks - the backend's StaffReadSuperusersChange, for reading everybody's endpoints. */
export function maySeeEveryWebhook(me: Me): boolean {
  return webhooksAreOn() && isStaff(me)
}

/** Superusers alone unpark somebody else's endpoint or retry what it was sent. */
export function mayTendWebhooks(me: Me): boolean {
  return webhooksAreOn() && me.is_superuser
}
