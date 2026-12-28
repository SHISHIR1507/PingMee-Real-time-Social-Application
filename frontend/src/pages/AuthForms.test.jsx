import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, fireEvent, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import toast from 'react-hot-toast'
import LoginPage from './LoginPage.jsx'
import OnboardingPage from './OnboardingPage.jsx'
import * as api from '../lib/api'
import { renderWithProviders, makeQueryClient } from '../test/render.jsx'
import { me } from '../test/fixtures.js'

vi.mock('../lib/api')
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

const fillLogin = async () => {
  await userEvent.type(screen.getByPlaceholderText('hello@example.com'), 'a@example.com')
  await userEvent.type(screen.getByPlaceholderText('••••••••'), 'supersecret123')
  await userEvent.click(screen.getByRole('button', { name: 'Sign In' }))
}

describe('LoginPage', () => {
  it('submits the credentials (regression guard)', async () => {
    vi.mocked(api.login).mockResolvedValue({ user: me })
    renderWithProviders(<LoginPage />)
    await fillLogin()
    expect(vi.mocked(api.login).mock.calls[0][0]).toEqual({ email: 'a@example.com', password: 'supersecret123' })
  })

  it('shows the server message (regression guard)', async () => {
    vi.mocked(api.login).mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } })
    renderWithProviders(<LoginPage />)
    await fillLogin()
    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
  })

  it('shows a fallback message when the server is unreachable', async () => {
    vi.mocked(api.login).mockRejectedValue(new Error('Network Error'))
    renderWithProviders(<LoginPage />)
    await fillLogin()
    expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument()
  })
})

describe('OnboardingPage', () => {
  const user = { ...me, isOnboarded: false, bio: 'hi', location: 'here' }
  // In the app, App has already loaded the user before onboarding renders.
  const renderOnboarding = () => {
    const queryClient = makeQueryClient()
    queryClient.setQueryData(['authUser'], { user })
    return renderWithProviders(<OnboardingPage />, { queryClient })
  }

  beforeEach(() => {
    vi.mocked(api.getAuthUser).mockResolvedValue({ user })
  })

  it('previews the profile card live while typing', async () => {
    renderOnboarding()
    const name = await screen.findByDisplayValue(me.fullName)
    await userEvent.clear(name)
    await userEvent.type(name, 'Zoe Park')
    const preview = screen.getByTestId('profile-preview')
    expect(within(preview).getByText('Zoe Park')).toBeInTheDocument()
    expect(within(preview).getByText('Native: English')).toBeInTheDocument()
  })

  it('shows the placeholder when the profile picture fails to load', async () => {
    renderOnboarding()
    const preview = await screen.findByAltText('Profile Preview')
    fireEvent.error(preview)
    expect(preview.getAttribute('src')).toBe('/avatar-placeholder.svg')
  })

  const submit = async () => {
    await screen.findByDisplayValue(me.fullName)
    await userEvent.click(screen.getByRole('button', { name: /complete onboarding/i }))
  }

  it('toasts the server message on failure (regression guard)', async () => {
    vi.mocked(api.completeOnboarding).mockRejectedValue({ response: { data: { message: 'All fields are required' } } })
    renderOnboarding()
    await submit()
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('All fields are required'))
  })

  it('toasts a fallback message when the server is unreachable', async () => {
    vi.mocked(api.completeOnboarding).mockRejectedValue(new Error('Network Error'))
    renderOnboarding()
    await submit()
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Something went wrong. Please try again.'))
  })
})

describe('SignUpPage', () => {
  it('shows the same fallback message as the other forms when the server is unreachable', async () => {
    const { default: SignUpPage } = await import('./SignUpPage.jsx')
    vi.mocked(api.signup).mockRejectedValue(new Error('Network Error'))
    renderWithProviders(<SignUpPage />)
    await userEvent.type(screen.getByPlaceholderText('John Doe'), 'New Person')
    await userEvent.type(screen.getByPlaceholderText('poison@example.com'), 'n@example.com')
    await userEvent.type(screen.getByPlaceholderText('********'), 'supersecret123')
    await userEvent.click(screen.getByRole('checkbox'))
    await userEvent.click(screen.getByRole('button', { name: 'Create Account' }))
    expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument()
  })
})
