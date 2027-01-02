import type { Translate } from '@/i18n/config'
import disclosure from '@/legal/storage.json'
import type { Analytics } from '@/lib/analytics'

/** The disclosure's page, linked beside the legal documents. */
export const STORAGE_PAGE = '/docs/storage'

export function storageKindLabels(t: Translate) {
  return {
    cookie: t('legal:storageKindCookie'),
    localStorage: t('legal:storageKindLocalStorage'),
    sessionStorage: t('legal:storageKindSessionStorage'),
    serviceWorker: t('legal:storageKindServiceWorker'),
    indexedDB: t('legal:storageKindIndexedDB'),
    cacheStorage: t('legal:storageKindCacheStorage'),
  }
}

export function storagePurposeLabels(t: Translate) {
  return {
    session: t('legal:storagePurposeSession'),
    csrf: t('legal:storagePurposeCsrf'),
    impersonation: t('legal:storagePurposeImpersonation'),
    sidebar: t('legal:storagePurposeSidebar'),
    timeZone: t('legal:storagePurposeTimeZone'),
    theme: t('legal:storagePurposeTheme'),
    paintings: t('legal:storagePurposePaintings'),
    pendingAct: t('legal:storagePurposePendingAct'),
    tooYoung: t('legal:storagePurposeTooYoung'),
    push: t('legal:storagePurposePush'),
    offlineCopy: t('legal:storagePurposeOfflineCopy'),
    offlineSignedOut: t('legal:storagePurposeOfflineSignedOut'),
    offlineData: t('legal:storagePurposeOfflineData'),
    offlinePage: t('legal:storagePurposeOfflinePage'),
    storageOff: t('legal:storagePurposeStorageOff'),
    analyticsChoice: t('legal:storagePurposeAnalyticsChoice'),
    gaVisitor: t('legal:storagePurposeGaVisitor'),
    gaVisit: t('legal:storagePurposeGaVisit'),
  }
}

export function storageSetByLabels(t: Translate) {
  return { site: t('legal:storageSetBySite'), google: t('legal:storageSetByGoogle') }
}

export function storageLastsLabels(t: Translate) {
  return {
    session: t('legal:storageLastsSession'),
    year: t('legal:storageLastsYear'),
    browser: t('legal:storageLastsBrowser'),
    week: t('legal:storageLastsWeek'),
    day: t('legal:storageLastsDay'),
    tab: t('legal:storageLastsTab'),
    cleared: t('legal:storageLastsCleared'),
    offline: t('legal:storageLastsOffline'),
    askedAgain: t('legal:storageLastsAskedAgain'),
    sixMonths: t('legal:storageLastsSixMonths'),
  }
}

export function storageGroupLabels(t: Translate) {
  return {
    needed: t('legal:storageGroupNeeded'),
    preferences: t('legal:storageGroupPreferences'),
    counting: t('legal:storageGroupCounting'),
  }
}

export function storageGroupHints(t: Translate) {
  return {
    needed: t('legal:storageGroupNeededHint'),
    preferences: t('legal:storageGroupPreferencesHint'),
    counting: t('legal:storageGroupCountingHint'),
  }
}

export type StorageItem = {
  name: string
  kind: keyof ReturnType<typeof storageKindLabels>
  purpose: keyof ReturnType<typeof storagePurposeLabels>
  setBy: keyof ReturnType<typeof storageSetByLabels>
  lasts: keyof ReturnType<typeof storageLastsLabels>
  /** How a visitor turns it off on the page; without, the site needs it. What `keep` names is asked of mayKeep()
   *  before each write. */
  choice?: 'keep' | 'analytics' | 'push' | 'offline'
  /** What has to be on for it to be set at all; always listed without. */
  onlyWith?: 'google' | 'minimumAge' | 'offline' | 'impersonation'
}

/** Every cookie and storage key the site can set; the e2e suite fails on one the page leaves out. */
export const STORAGE_ITEMS = disclosure.items as readonly StorageItem[]

/** What is on, as the server reads it: the page discloses that and no more. */
export type Disclosed = {
  analytics: Analytics | null
  sentry: boolean
  minimumAge?: boolean
  offline?: boolean
  impersonation: boolean
}
export function storageItems({
  analytics,
  minimumAge = false,
  offline = false,
  impersonation,
}: Omit<Disclosed, 'sentry'>): StorageItem[] {
  const google = analytics?.tool === 'google' ? analytics.site : ''
  const on = { google: google !== '', minimumAge, offline, impersonation }
  return STORAGE_ITEMS.filter(({ onlyWith }) => !onlyWith || on[onlyWith]).map((item) => ({
    ...item,
    // Google names it after the measurement ID, less its G-.
    name: item.name.replace('<id>', google.replace('G-', '')),
  }))
}

/** The other companies' services a visit reaches, each with what it is sent. */
export function storageServices(t: Translate, { analytics, sentry }: Pick<Disclosed, 'analytics' | 'sentry'>) {
  const tools = {
    plausible: { name: 'Plausible', sent: t('legal:serviceSentPlausible') },
    umami: { name: 'Umami', sent: t('legal:serviceSentUmami') },
    google: { name: 'Google Analytics', sent: t('legal:serviceSentGoogle') },
  }
  return [
    ...(sentry ? [{ name: 'Sentry', sent: t('legal:serviceSentSentry') }] : []),
    ...(analytics ? [tools[analytics.tool]] : []),
  ]
}
