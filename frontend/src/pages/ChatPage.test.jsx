import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ChatPage from './ChatPage.jsx'
import * as api from '../lib/api'
import { renderWithProviders } from '../test/render.jsx'
import { me, friend } from '../test/fixtures.js'

const chat = vi.hoisted(() => {
  const channel = { id: 'channel-id', watch: vi.fn(), sendMessage: vi.fn() }
  const client = { connectUser: vi.fn(), disconnectUser: vi.fn(), channel: vi.fn(() => channel) }
  return { channel, client }
})

vi.mock('../lib/api')
vi.mock('stream-chat', () => {
  const StreamChat = vi.fn(function StreamChat() { return chat.client })
  StreamChat.getInstance = vi.fn(() => chat.client)
  return { StreamChat }
})
vi.mock('stream-chat-react', () => {
  const Pass = ({ children }) => <div>{children}</div>
  return {
    Chat: ({ children, theme }) => <div data-testid="chat" data-chat-theme={theme}>{children}</div>,
    Channel: Pass,
    Window: Pass,
    ChannelHeader: () => <div>channel header</div>,
    MessageList: () => <div>message list</div>,
    MessageInput: () => <div>message input</div>,
    Thread: () => null,
  }
})

const renderChat = () => renderWithProviders(<ChatPage />, { route: `/chat/${friend._id}`, path: '/chat/:id' })

beforeEach(() => {
  chat.client.connectUser.mockResolvedValue()
  chat.client.disconnectUser.mockResolvedValue()
  chat.channel.watch.mockResolvedValue()
  chat.channel.sendMessage.mockResolvedValue()
  vi.mocked(api.getAuthUser).mockResolvedValue({ user: me })
  vi.mocked(api.getStreamToken).mockResolvedValue({ token: 'tok' })
  vi.mocked(api.openChatChannel).mockResolvedValue({ channelId: 'server-channel' })
})

describe('ChatPage', () => {
  it('connects the user and shows the conversation (regression guard)', async () => {
    renderChat()
    expect(await screen.findByText('message list')).toBeInTheDocument()
    expect(chat.client.connectUser).toHaveBeenCalledWith(
      { id: me._id, name: me.fullName, image: me.profilePic }, 'tok'
    )
    expect(chat.channel.watch).toHaveBeenCalled()
  })

  it('sends a call link into the chat (regression guard)', async () => {
    renderChat()
    await screen.findByText('message list')
    await userEvent.click(screen.getByRole('button', { name: /start video call/i }))
    expect(chat.channel.sendMessage).toHaveBeenCalledWith({
      text: `I've started a video call. Join me here: ${window.location.origin}/call/channel-id`,
    })
  })

  it('asks the server to open the channel and watches the id it returns', async () => {
    renderChat()
    await screen.findByText('message list')
    expect(vi.mocked(api.openChatChannel).mock.calls[0][0]).toBe(friend._id)
    expect(chat.client.channel).toHaveBeenCalledWith('messaging', 'server-channel')
  })

  it('explains when the other user is not a friend', async () => {
    vi.mocked(api.openChatChannel).mockRejectedValue({ response: { status: 403 } })
    renderChat()
    expect(await screen.findByText('You can only chat with friends.')).toBeInTheDocument()
    expect(chat.channel.watch).not.toHaveBeenCalled()
  })

  it('disconnects from chat when the page closes', async () => {
    const { unmount } = renderChat()
    await screen.findByText('message list')
    unmount()
    expect(chat.client.disconnectUser).toHaveBeenCalled()
  })

  it('uses the dark chat theme when the app theme is dark', async () => {
    localStorage.setItem('Ping_Mee-theme', 'coffee')
    renderChat()
    await screen.findByText('message list')
    expect(screen.getByTestId('chat')).toHaveAttribute('data-chat-theme', 'str-chat__theme-dark')
  })
})
