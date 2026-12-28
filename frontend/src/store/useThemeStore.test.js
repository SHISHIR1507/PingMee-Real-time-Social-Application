import { describe, it, expect, beforeEach, vi } from 'vitest'

const load = async () => {
  vi.resetModules()
  return (await import('./useThemeStore.js')).useThemeStore
}

beforeEach(() => localStorage.clear())

describe('theme store', () => {
  it('defaults to the ghost theme', async () => {
    const store = await load()
    expect(store.getState().theme).toBe('ghost')
  })

  it('falls back to ghost when a removed theme was saved', async () => {
    localStorage.setItem('Ping_Mee-theme', 'coffee')
    const store = await load()
    expect(store.getState().theme).toBe('ghost')
  })

  it('keeps a saved theme that still exists', async () => {
    localStorage.setItem('Ping_Mee-theme', 'mist')
    const store = await load()
    expect(store.getState().theme).toBe('mist')
  })

  it('ignores unknown themes passed to setTheme', async () => {
    const store = await load()
    store.getState().setTheme('nope')
    expect(store.getState().theme).toBe('ghost')
    store.getState().setTheme('midnight')
    expect(store.getState().theme).toBe('midnight')
    expect(localStorage.getItem('Ping_Mee-theme')).toBe('midnight')
  })
})
