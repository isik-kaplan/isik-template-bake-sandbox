export type Phone = 'none' | 'optional' | 'required'

// EXPO_PUBLIC_PHONE_ENABLED, the backend's ACCOUNTS__PHONE__ENABLED; unset, the answer given at generation. On, the
// option chosen at generation; off, none.
const ENABLED = process.env.EXPO_PUBLIC_PHONE_ENABLED ?? 'true'
export const PHONE: Phone = ENABLED === 'true' ? 'required' : 'none'
