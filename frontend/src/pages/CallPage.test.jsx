import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import CallPage from './CallPage.jsx'
import * as api from '../lib/api'
import { renderWithProviders } from '../test/render.jsx'
import { me } from '../test/fixtures.js'

const sdk = vi.hoisted(() => {
  const state = { callingState: 'joined' }
  const call = {
    state,
    join: vi.fn(),
    leave: vi.fn(),
  }
  const client = { call: vi.fn(() => call), disconnectUser: vi.fn() }
  return { state, call, client }
})

vi.mock('../lib/api')
vi.mock('@stream-io/video-react-sdk/dist/css/styles.css', () => ({}))
vi.mock('@stream-io/video-react-sdk', () => {
  const Pass = ({ children }) => <div>{children}</div>
  return {
    StreamVideoClient: vi.fn(function StreamVideoClient() { return sdk.client }),
    StreamVideo: Pass,
    StreamCall: Pass,
    StreamTheme: Pass,
    CallControls: () => <div>call controls</div>,
    SpeakerLayout: () => <div>speaker layout</div>,
    CallingState: { LEFT: 'left', JOINED: 'joined' },
    useCallStateHooks: () => ({ useCallCallingState: () => sdk.state.callingState }),
  }
})

const { StreamVideoClient } = await import('@stream-io/video-react-sdk')
const callId = 'aaaaaaaaaaaaaaaaaaaaaaaa-bbbbbbbbbbbbbbbbbbbbbbbb'
const renderCall = () => renderWithProviders(<CallPage />, { route: `/call/${callId}`, path: '/call/:id' })

beforeEach(() => {
  sdk.state.callingState = 'joined'
  sdk.call.join.mockResolvedValue()
  sdk.call.leave.mockResolvedValue()
  sdk.client.disconnectUser.mockResolvedValue()
  vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
  vi.mocked(api.getStreamToken).mockResolvedValue({ token: 'tok' })
  vi.mocked(api.authorizeCall).mockResolvedValue({ allowed: true })
})

describe('CallPage', () => {
  it('joins the call with the user and token (regression guard)', async () => {
    renderCall()
    expect(await screen.findByText('speaker layout')).toBeInTheDocument()
    expect(StreamVideoClient).toHaveBeenCalledWith(expect.objectContaining({
      user: { id: me._id, name: me.fullName, image: me.profilePic },
      token: 'tok',
    }))
    expect(sdk.client.call).toHaveBeenCalledWith('default', callId)
    expect(sdk.call.join).toHaveBeenCalledWith({ create: true })
  })

  it('waits for the token without throwing', async () => {
    vi.mocked(api.getStreamToken).mockReturnValue(new Promise(() => {}))
    renderCall()
    await waitFor(() => expect(api.getStreamToken).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r, 20))
    expect(StreamVideoClient).not.toHaveBeenCalled()
  })

  it('shows an error when the token cannot be fetched', async () => {
    vi.mocked(api.getStreamToken).mockRejectedValue(new Error('500'))
    renderCall()
    expect(await screen.findByText(/could not initialize call/i)).toBeInTheDocument()
  })

  it('refuses to join a call the server does not allow', async () => {
    vi.mocked(api.authorizeCall).mockRejectedValue({ response: { status: 403 } })
    renderCall()
    expect(await screen.findByText('You are not allowed to join this call.')).toBeInTheDocument()
    expect(StreamVideoClient).not.toHaveBeenCalled()
  })

  it('leaves the call and disconnects when the page closes', async () => {
    const { unmount } = renderCall()
    await screen.findByText('speaker layout')
    unmount()
    expect(sdk.call.leave).toHaveBeenCalled()
    expect(sdk.client.disconnectUser).toHaveBeenCalled()
  })

  it('goes home after the call is left', async () => {
    sdk.state.callingState = 'left'
    renderCall()
    expect(await screen.findByText('navigated away')).toBeInTheDocument()
  })
})
