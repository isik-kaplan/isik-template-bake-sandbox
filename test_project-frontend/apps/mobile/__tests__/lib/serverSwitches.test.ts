import { useServerSwitches } from '@/lib/serverSwitches'

import { act, renderHook, waitFor } from '@testing-library/react-native'

const mockMe = jest.fn()
jest.mock('@/lib/api', () => ({ getApi: () => ({ me: () => mockMe() }) }))

const OFF = { selfDeletion: false, applicationsOn: false }

describe('useServerSwitches', () => {
  beforeEach(() => jest.clearAllMocks())

  it('offers nothing until users/me answers, then what it answered', async () => {
    let answer: (value: unknown) => void = () => undefined
    mockMe.mockReturnValue(new Promise((resolve) => (answer = resolve)))
    const { result } = await renderHook(() => useServerSwitches())
    expect(result.current).toEqual(OFF)

    answer({ data: { self_deletion: true, applications_on: false } })

    await waitFor(() => expect(result.current).toEqual({ ...OFF, selfDeletion: true }))
    expect(mockMe).toHaveBeenCalledTimes(1)
  })

  it('lists the apps let in while the server lets them in', async () => {
    mockMe.mockResolvedValue({ data: { self_deletion: false, applications_on: true } })
    const { result } = await renderHook(() => useServerSwitches())
    await waitFor(() => expect(result.current).toEqual({ ...OFF, applicationsOn: true }))
  })

  it.each([
    ['a failed answer', () => mockMe.mockResolvedValue({ data: undefined })],
    ['no answer at all', () => mockMe.mockRejectedValue(new Error('offline'))],
  ])('offers nothing after %s', async (_, answer) => {
    answer()
    const { result } = await renderHook(() => useServerSwitches())
    await waitFor(() => expect(mockMe).toHaveBeenCalled())
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    expect(result.current).toEqual(OFF)
  })

  it('keeps what it has once unmounted before the answer', async () => {
    let answer: (value: unknown) => void = () => undefined
    mockMe.mockReturnValue(new Promise((resolve) => (answer = resolve)))
    const { result, unmount } = await renderHook(() => useServerSwitches())
    await unmount()
    answer({ data: { self_deletion: true, applications_on: true } })
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    expect(result.current).toEqual(OFF)
  })
})
