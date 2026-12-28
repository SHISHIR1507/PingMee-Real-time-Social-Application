import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FriendsPage from './FriendsPage.jsx'
import FriendCard from '../components/FriendCard.jsx'
import * as api from '../lib/api'
import { renderWithProviders } from '../test/render.jsx'
import { friend } from '../test/fixtures.js'

vi.mock('../lib/api')
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

beforeEach(() => {
  vi.mocked(api.getUserFriends).mockResolvedValue([friend])
})

describe('FriendsPage', () => {
  it('lists friends with a count (regression guard)', async () => {
    renderWithProviders(<FriendsPage />)
    expect(await screen.findByText('Best Friend')).toBeInTheDocument()
    expect(screen.getByText('1 friend')).toBeInTheDocument()
  })

  it('has a single chat link per friend', async () => {
    renderWithProviders(<FriendsPage />)
    await screen.findByText('Best Friend')
    const chatLinks = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === `/chat/${friend._id}`)
    expect(chatLinks).toHaveLength(1)
  })

  it('can remove a friend', async () => {
    vi.mocked(api.removeFriend).mockResolvedValue({})
    renderWithProviders(<FriendsPage />)
    await screen.findByText('Best Friend')

    vi.mocked(api.getUserFriends).mockResolvedValue([])
    await userEvent.click(screen.getByRole('button', { name: 'Remove Best Friend' }))

    expect(vi.mocked(api.removeFriend).mock.calls[0][0]).toBe(friend._id)
    await waitFor(() => expect(screen.queryByText('Best Friend')).not.toBeInTheDocument())
  })
})

describe('FriendCard images', () => {
  it('falls back to a local avatar when the picture fails to load', () => {
    renderWithProviders(<FriendCard friend={friend} />)
    const img = screen.getByAltText('Best Friend')
    fireEvent.error(img)
    expect(img).toHaveAttribute('src', '/avatar-placeholder.svg')
  })

  it('hides a flag that fails to load', () => {
    renderWithProviders(<FriendCard friend={friend} />)
    const flag = screen.getByAltText('spanish flag')
    fireEvent.error(flag)
    expect(screen.queryByAltText('spanish flag')).not.toBeInTheDocument()
  })
})
