import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CommandPalette from './CommandPalette.jsx'
import * as api from '../lib/api'
import { renderWithProviders } from '../test/render.jsx'
import { friend } from '../test/fixtures.js'
import { useThemeStore } from '../store/useThemeStore.js'

vi.mock('../lib/api')

const renderPalette = () => renderWithProviders(<CommandPalette />, { route: '/', path: '/' })

beforeEach(() => {
  vi.mocked(api.getUserFriends).mockResolvedValue([friend])
  vi.mocked(api.logout).mockResolvedValue({})
  useThemeStore.getState().setTheme('ghost')
})

describe('CommandPalette', () => {
  it('is closed until opened', () => {
    renderPalette()
    expect(screen.queryByRole('dialog', { name: 'Command menu' })).not.toBeInTheDocument()
  })

  it('opens with Ctrl+K and closes with Escape', async () => {
    renderPalette()
    await userEvent.keyboard('{Control>}k{/Control}')
    expect(await screen.findByRole('dialog', { name: 'Command menu' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Command menu' })).not.toBeInTheDocument())
  })

  it('opens from its button', async () => {
    renderPalette()
    await userEvent.click(screen.getByRole('button', { name: 'Open command menu' }))
    expect(await screen.findByRole('dialog', { name: 'Command menu' })).toBeInTheDocument()
  })

  it('finds a friend and opens the chat with Enter', async () => {
    renderPalette()
    await userEvent.click(screen.getByRole('button', { name: 'Open command menu' }))
    await userEvent.type(screen.getByRole('combobox', { name: 'Search people and pages' }), 'best')
    expect(await screen.findByRole('option', { name: /chat with best friend/i })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /notifications/i })).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByText('navigated away')).toBeInTheDocument()
  })

  it('switches the theme', async () => {
    renderPalette()
    await userEvent.click(screen.getByRole('button', { name: 'Open command menu' }))
    await userEvent.type(screen.getByRole('combobox', { name: 'Search people and pages' }), 'mist')
    await userEvent.click(await screen.findByRole('option', { name: /theme: mist/i }))
    expect(useThemeStore.getState().theme).toBe('mist')
  })

  it('moves the selection with the arrow keys', async () => {
    renderPalette()
    await userEvent.click(screen.getByRole('button', { name: 'Open command menu' }))
    const options = await screen.findAllByRole('option')
    expect(options[0]).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true')
  })
})
