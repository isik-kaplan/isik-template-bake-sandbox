import { CONFIG } from '@/config/public'

export type Phone = 'none' | 'optional' | 'required'

// What accounts do with numbers: the option chosen at generation while the backend's ACCOUNTS__PHONE__ENABLED is
// on, none while it's off. Read when called: the config only exists at runtime, not while Next builds the pages.
export function phoneRequirement(): Phone {
  return CONFIG.ACCOUNTS.PHONE.ENABLED ? 'required' : 'none'
}
