import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from './Navbar.jsx'
import Sidebar from './Sidebar.jsx'
import * as api from '../lib/api'
import { renderWithProviders } from '../test/render.jsx'
import { me } from '../test/fixtures.js'

vi.mock('../lib/api')

beforeEach(() => {
  vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
  vi.mocked(api.logout).mockResolvedValue({})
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

describe('Sidebar', () => {
  it('shows the user and the main links (regression guard)', async () => {
    renderWithProviders(<Sidebar />)
    expect(await screen.findByText(me.fullName)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Friends' })).toHaveAttribute('href', '/friends')
  })

  it('does not claim the user is online', async () => {
    renderWithProviders(<Sidebar />)
    await screen.findByText(me.fullName)
    expect(screen.queryByText('Online')).not.toBeInTheDocument()
  })
})
