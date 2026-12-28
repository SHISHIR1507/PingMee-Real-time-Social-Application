import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import NotificationsPage from './NotificationsPage.jsx'
import * as api from '../lib/api'
import { renderWithProviders } from '../test/render.jsx'
import { friend } from '../test/fixtures.js'

vi.mock('../lib/api')

const incoming = { _id: 'req1', sender: friend }
const accepted = { _id: 'req2', recipient: { _id: 'c', fullName: 'New Pal', profilePic: 'https://avatar.iran.liara.run/public/3.png' } }

describe('NotificationsPage', () => {
  it('lists incoming requests and accepts one (regression guard)', async () => {
    vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [incoming], acceptedReqs: [] })
    vi.mocked(api.acceptFriendRequest).mockResolvedValue({})
    renderWithProviders(<NotificationsPage />)

    expect(await screen.findByText('Best Friend')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /accept/i }))
    expect(vi.mocked(api.acceptFriendRequest).mock.calls[0][0]).toBe('req1')
  })

  it('capitalises language names', async () => {
    vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [incoming], acceptedReqs: [] })
    renderWithProviders(<NotificationsPage />)
    expect(await screen.findByText('Native: Spanish')).toBeInTheDocument()
    expect(screen.getByText('Learning: English')).toBeInTheDocument()
  })

  it('shows an empty state when there is nothing (regression guard)', async () => {
    vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [], acceptedReqs: [] })
    renderWithProviders(<NotificationsPage />)
    expect(await screen.findByText('No notifications yet')).toBeInTheDocument()
  })

  it('names the person who accepted your request', async () => {
    vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [], acceptedReqs: [accepted] })
    renderWithProviders(<NotificationsPage />)
    expect(await screen.findByText('New Pal accepted your friend request')).toBeInTheDocument()
  })

  it('lets you decline an incoming request', async () => {
    vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [incoming], acceptedReqs: [] })
    vi.mocked(api.deleteFriendRequest).mockResolvedValue({})
    renderWithProviders(<NotificationsPage />)

    await userEvent.click(await screen.findByRole('button', { name: /decline/i }))
    expect(vi.mocked(api.deleteFriendRequest).mock.calls[0][0]).toBe('req1')
    await waitFor(() => expect(api.getFriendRequests).toHaveBeenCalledTimes(2))
  })

  it('does not log to the console', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [], acceptedReqs: [accepted] })
    renderWithProviders(<NotificationsPage />)
    await screen.findByText('New Pal')
    expect(log).not.toHaveBeenCalled()
    log.mockRestore()
  })
})
