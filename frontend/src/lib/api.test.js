import { describe, it, expect, vi } from 'vitest'
import axiosInstance from './axios'
import { getAuthUser } from './api'

vi.mock('./axios', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }))

describe('getAuthUser', () => {
  it('returns the response body when logged in (regression guard)', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: { user: { _id: '1' } } })
    expect(await getAuthUser()).toEqual({ user: { _id: '1' } })
  })

  it('returns null when the server says the user is not logged in', async () => {
    vi.mocked(axiosInstance.get).mockRejectedValue({ response: { status: 401 } })
    expect(await getAuthUser()).toBeNull()
  })

  it('throws for other failures so the app can show an error', async () => {
    const err = new Error('Network Error')
    vi.mocked(axiosInstance.get).mockRejectedValue(err)
    await expect(getAuthUser()).rejects.toBe(err)
  })
})

describe('friend endpoints', () => {
  it('deleteFriendRequest calls DELETE /users/friend-request/:id', async () => {
    const { deleteFriendRequest } = await import('./api')
    vi.mocked(axiosInstance.delete).mockResolvedValue({ data: { ok: 1 } })
    expect(await deleteFriendRequest('r1')).toEqual({ ok: 1 })
    expect(axiosInstance.delete).toHaveBeenCalledWith('/users/friend-request/r1')
  })

  it('removeFriend calls DELETE /users/friends/:id', async () => {
    const { removeFriend } = await import('./api')
    vi.mocked(axiosInstance.delete).mockResolvedValue({ data: { ok: 1 } })
    expect(await removeFriend('u1')).toEqual({ ok: 1 })
    expect(axiosInstance.delete).toHaveBeenCalledWith('/users/friends/u1')
  })
})

describe('chat endpoints', () => {
  it('openChatChannel calls POST /chat/channel/:id', async () => {
    const { openChatChannel } = await import('./api')
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: { channelId: 'a-b' } })
    expect(await openChatChannel('b')).toEqual({ channelId: 'a-b' })
    expect(axiosInstance.post).toHaveBeenCalledWith('/chat/channel/b')
  })

  it('authorizeCall calls GET /chat/call/:id', async () => {
    const { authorizeCall } = await import('./api')
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: { allowed: true } })
    expect(await authorizeCall('a-b')).toEqual({ allowed: true })
    expect(axiosInstance.get).toHaveBeenCalledWith('/chat/call/a-b')
  })
})
