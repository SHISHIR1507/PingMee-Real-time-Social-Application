import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'
import * as api from './lib/api'
import { renderWithProviders } from './test/render.jsx'
import { me } from './test/fixtures.js'

vi.mock('./lib/api')

beforeEach(() => {
  vi.mocked(api.getUserFriends).mockResolvedValue([])
  vi.mocked(api.getRecommendedUsers).mockResolvedValue([])
  vi.mocked(api.getOutgoingFriendReqs).mockResolvedValue([])
  vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [], acceptedReqs: [] })
})

describe('routing (regression guard)', () => {
  it('sends logged-out visitors to the login page', async () => {
    vi.mocked(api.getAuthUser).mockResolvedValue(null)
    renderWithProviders(<App />, { route: '/' })
    expect(await screen.findByText('Welcome Back')).toBeInTheDocument()
  })

  it('sends users who have not onboarded to onboarding', async () => {
    vi.mocked(api.getAuthUser).mockResolvedValue({ user: { ...me, isOnboarded: false } })
    renderWithProviders(<App />, { route: '/' })
    expect(await screen.findByText('Complete Your Profile')).toBeInTheDocument()
  })

  it('shows the home page to onboarded users', async () => {
    vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
    renderWithProviders(<App />, { route: '/login' })
    expect(await screen.findByText('Meet New People')).toBeInTheDocument()
  })
})

describe('unknown routes', () => {
  it('shows a not-found page with a link home', async () => {
    vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
    renderWithProviders(<App />, { route: '/no/such/page' })
    expect(await screen.findByText('Page not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /go home/i })).toHaveAttribute('href', '/')
  })
})

describe('server unavailable', () => {
  it('shows an error with a retry button instead of the login page', async () => {
    vi.mocked(api.getAuthUser).mockRejectedValueOnce(new Error('Network Error'))
    renderWithProviders(<App />, { route: '/' })
    expect(await screen.findByText(/could not reach the server/i)).toBeInTheDocument()
    expect(screen.queryByText('Welcome Back')).not.toBeInTheDocument()

    vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
    await userEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(await screen.findByText('Meet New People')).toBeInTheDocument()
  })
})

describe('server unavailable theme', () => {
  it('renders the error screen in the selected theme', async () => {
    const { useThemeStore } = await import('./store/useThemeStore.js')
    useThemeStore.getState().setTheme('mist')
    vi.mocked(api.getAuthUser).mockRejectedValueOnce(new Error('Network Error'))
    renderWithProviders(<App />, { route: '/' })
    const heading = await screen.findByText(/could not reach the server/i)
    expect(heading.closest('[data-theme]')).toHaveAttribute('data-theme', 'mist')
    useThemeStore.getState().setTheme('ghost')
  })
})

describe('logging', () => {
  it('does not log the user object to the console', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
    renderWithProviders(<App />, { route: '/' })
    await screen.findByText('Meet New People')
    expect(log).not.toHaveBeenCalled()
    log.mockRestore()
  })
})

describe('logout flow (regression guard)', () => {
  it('returns to the login page after logging out', async () => {
    vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
    vi.mocked(api.logout).mockResolvedValue({})
    renderWithProviders(<App />, { route: '/' })
    await screen.findByText('Meet New People')

    vi.mocked(api.getAuthUser).mockResolvedValue(null)
    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(await screen.findByText('Welcome Back')).toBeInTheDocument()
  })
})
