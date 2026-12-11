import { describe, expect, it, vi } from 'vitest'

const CONFIG = vi.hoisted(() => ({ ACCOUNTS: { PHONE: { ENABLED: true } } }))
vi.mock('@/config/public', () => ({ CONFIG }))

describe('phoneRequirement', () => {
  it('is the option chosen at generation while ACCOUNTS__PHONE__ENABLED is on, and none while it is off', async () => {
    vi.resetModules()
    expect((await import('@/config/phone')).phoneRequirement()).toBe('required')

    CONFIG.ACCOUNTS.PHONE.ENABLED = false
    vi.resetModules()
    expect((await import('@/config/phone')).phoneRequirement()).toBe('none')
    CONFIG.ACCOUNTS.PHONE.ENABLED = true
  })
})
