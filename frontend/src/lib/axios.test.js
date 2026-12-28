import { describe, it, expect, vi, afterEach } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('axios instance', () => {
  it('defaults to the local backend and sends cookies (regression guard)', async () => {
    vi.stubEnv('VITE_API_URL', '')
    const { default: instance } = await import('./axios')
    expect(instance.defaults.baseURL).toBe('http://localhost:5005/api')
    expect(instance.defaults.withCredentials).toBe(true)
  })

  it('uses VITE_API_URL when set', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.pingmee.example.com/api')
    const { default: instance } = await import('./axios')
    expect(instance.defaults.baseURL).toBe('https://api.pingmee.example.com/api')
  })
})
