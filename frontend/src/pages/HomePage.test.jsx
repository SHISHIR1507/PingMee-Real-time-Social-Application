import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import toast from 'react-hot-toast'
import HomePage from './HomePage.jsx'
import * as api from '../lib/api'
import { renderWithProviders, makeQueryClient } from '../test/render.jsx'
import { friend, me } from '../test/fixtures.js'

vi.mock('../lib/api')
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))

const ana = { _id: 'u1', fullName: 'Ana', nativeLanguage: 'spanish', learningLanguage: 'english', profilePic: 'https://avatar.iran.liara.run/public/7.png' }
const bo = { _id: 'u2', fullName: 'Bo', nativeLanguage: 'french', learningLanguage: 'english', profilePic: 'https://avatar.iran.liara.run/public/8.png' }

const card = (name) => screen.getByRole('heading', { name }).closest('.card')

beforeEach(() => {
  vi.mocked(api.getUserFriends).mockResolvedValue([friend])
  vi.mocked(api.getRecommendedUsers).mockResolvedValue([ana, bo])
  vi.mocked(api.getOutgoingFriendReqs).mockResolvedValue([])
  vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [], acceptedReqs: [] })
})

const renderAsMe = () => {
  vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
  const queryClient = makeQueryClient()
  queryClient.setQueryData(['authUser'], { user: me })
  return renderWithProviders(<HomePage />, { queryClient })
}

describe('HomePage hero', () => {
  it('greets the user by first name', async () => {
    renderAsMe()
    expect(await screen.findByRole('heading', { level: 1, name: /good (morning|afternoon|evening),\s+me/i })).toBeInTheDocument()
  })

  it('shows friend and waiting-request counts', async () => {
    vi.mocked(api.getFriendRequests).mockResolvedValue({ incomingReqs: [{ _id: 'a' }, { _id: 'b' }, { _id: 'c' }], acceptedReqs: [] })
    renderAsMe()
    const friends = await screen.findByTestId('stat-friends')
    await waitFor(() => expect(friends).toHaveTextContent('1'))
    await waitFor(() => expect(screen.getByTestId('stat-requests')).toHaveTextContent('3'))
  })

  it('marks people whose languages mirror yours as a perfect match', async () => {
    renderAsMe()
    await screen.findByRole('heading', { name: 'Ana' })
    expect(within(card('Ana')).getByText('Perfect match')).toBeInTheDocument()
    expect(within(card('Bo')).queryByText('Perfect match')).not.toBeInTheDocument()
  })
})

describe('HomePage', () => {
  it('shows friends and recommended people (regression guard)', async () => {
    renderWithProviders(<HomePage />)
    expect(await screen.findByText('Best Friend')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Ana' })).toBeInTheDocument()
  })

  it('sends a request and then shows it as sent (regression guard)', async () => {
    vi.mocked(api.sendFriendRequest).mockResolvedValue({ _id: 'r1' })
    renderWithProviders(<HomePage />)
    await screen.findByRole('heading', { name: 'Ana' })

    vi.mocked(api.getOutgoingFriendReqs).mockResolvedValue([{ _id: 'r1', recipient: ana }])
    await userEvent.click(within(card('Ana')).getByRole('button', { name: /send friend request/i }))

    expect(vi.mocked(api.sendFriendRequest).mock.calls[0][0]).toBe('u1')
    expect(await within(card('Ana')).findByText('Request Sent')).toBeInTheDocument()
  })

  it('clears "Request Sent" once the request is gone', async () => {
    vi.mocked(api.getOutgoingFriendReqs).mockResolvedValue([{ _id: 'r1', recipient: ana }])
    const { queryClient } = renderWithProviders(<HomePage />)
    expect(await screen.findByText('Request Sent')).toBeInTheDocument()

    vi.mocked(api.getOutgoingFriendReqs).mockResolvedValue([])
    await queryClient.invalidateQueries({ queryKey: ['outgoingFriendReqs'] })

    await waitFor(() => expect(screen.queryByText('Request Sent')).not.toBeInTheDocument())
  })

  it('only disables the button of the person being requested', async () => {
    vi.mocked(api.sendFriendRequest).mockReturnValue(new Promise(() => {}))
    renderWithProviders(<HomePage />)
    await screen.findByRole('heading', { name: 'Ana' })

    await userEvent.click(within(card('Ana')).getByRole('button', { name: /send friend request/i }))

    expect(within(card('Ana')).getByRole('button', { name: /send friend request/i })).toBeDisabled()
    expect(within(card('Bo')).getByRole('button', { name: /send friend request/i })).toBeEnabled()
  })

  it('tells the user when sending fails', async () => {
    vi.mocked(api.sendFriendRequest).mockRejectedValue({ response: { data: { message: 'Friend request already exists' } } })
    renderWithProviders(<HomePage />)
    await screen.findByRole('heading', { name: 'Ana' })
    await userEvent.click(within(card('Ana')).getByRole('button', { name: /send friend request/i }))
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Friend request already exists'))
  })

  it('lets the user cancel a sent request', async () => {
    vi.mocked(api.getOutgoingFriendReqs).mockResolvedValue([{ _id: 'r1', recipient: ana }])
    vi.mocked(api.deleteFriendRequest).mockResolvedValue({})
    renderWithProviders(<HomePage />)
    await screen.findByText('Request Sent')

    vi.mocked(api.getOutgoingFriendReqs).mockResolvedValue([])
    await userEvent.click(within(card('Ana')).getByRole('button', { name: /cancel request/i }))

    expect(vi.mocked(api.deleteFriendRequest).mock.calls[0][0]).toBe('r1')
    await waitFor(() => expect(screen.queryByText('Request Sent')).not.toBeInTheDocument())
  })
})
