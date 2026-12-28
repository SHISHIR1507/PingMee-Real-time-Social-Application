import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from './Navbar.jsx'
import * as api from '../lib/api'
import { renderWithProviders } from '../test/render.jsx'
import { me } from '../test/fixtures.js'

vi.mock('../lib/api')

beforeEach(() => {
  vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
  vi.mocked(api.logout).mockResolvedValue({})
  vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [], acceptedReqs: [] })
})

describe('Navbar', () => {
  it('logs out through the API (regression guard)', async () => {
    renderWithProviders(<Navbar />)
    await userEvent.click(await screen.findByRole('button', { name: 'Log out' }))
    expect(api.logout).toHaveBeenCalled()
  })

  it('forgets all cached data on logout, including the chat token', async () => {
    const { queryClient } = renderWithProviders(<Navbar />)
    queryClient.setQueryData(['streamToken', me._id], { token: 'old' })
    queryClient.setQueryData(['friends'], [{ _id: 'x' }])

    await userEvent.click(await screen.findByRole('button', { name: 'Log out' }))

    await waitFor(() => expect(queryClient.getQueryData(['streamToken', me._id])).toBeUndefined())
    expect(queryClient.getQueryData(['friends'])).toBeUndefined()
    expect(queryClient.getQueryData(['authUser'])).toBeNull()
  })

  it('labels its icon controls', async () => {
    renderWithProviders(<Navbar />)
    const bell = await screen.findByRole('link', { name: 'Notifications' })
    expect(bell).toHaveAttribute('href', '/notifications')
    expect(within(bell).queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Choose theme' })).toBeInTheDocument()
  })

  it('offers navigation on small screens', async () => {
    renderWithProviders(<Navbar />)
    const mobileNav = await screen.findByRole('navigation', { name: 'Mobile' })
    expect(within(mobileNav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(within(mobileNav).getByRole('link', { name: 'Friends' })).toHaveAttribute('href', '/friends')
  })
})

describe('Navbar, main navigation', () => {
  it('shows the user and the main links', async () => {
    renderWithProviders(<Navbar />)
    expect(await screen.findByText(me.fullName)).toBeInTheDocument()
    const main = screen.getByRole('navigation', { name: 'Main' })
    expect(within(main).getByRole('link', { name: 'Friends' })).toHaveAttribute('href', '/friends')
    expect(within(main).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
  })

  it('does not claim the user is online', async () => {
    renderWithProviders(<Navbar />)
    await screen.findByText(me.fullName)
    expect(screen.queryByText('Online')).not.toBeInTheDocument()
  })

  it('marks the current page', async () => {
    renderWithProviders(<Navbar />, { route: '/friends' })
    const main = await screen.findByRole('navigation', { name: 'Main' })
    expect(within(main).getByRole('link', { name: 'Friends' })).toHaveAttribute('aria-current', 'page')
    expect(within(main).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })

  it('shows how many friend requests are waiting', async () => {
    vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [{ _id: 'r1' }, { _id: 'r2' }], acceptedReqs: [] })
    renderWithProviders(<Navbar />)
    expect(await screen.findByText('2 new')).toBeInTheDocument()
  })
})
