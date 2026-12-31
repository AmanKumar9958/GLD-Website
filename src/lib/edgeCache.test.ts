import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockInvoke = vi.fn()

vi.mock('./supabase', () => ({
  supabase: {
    functions: {
      invoke: (...args: unknown[]) => mockInvoke(...args),
    },
  },
}))

describe('fetchFromRedisEdge', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.unstubAllEnvs()
    mockInvoke.mockReset()
  })

  it('returns null without invoking edge function when VITE_USE_REDIS_CACHE is not true', async () => {
    vi.stubEnv('VITE_USE_REDIS_CACHE', 'false')
    const { fetchFromRedisEdge } = await import('./edgeCache')

    const res = await fetchFromRedisEdge('published_tests')
    expect(res).toBeNull()
    expect(mockInvoke).not.toHaveBeenCalled()
  })

  it('returns parsed data when edge function succeeds', async () => {
    vi.stubEnv('VITE_USE_REDIS_CACHE', 'true')
    mockInvoke.mockResolvedValue({
      data: { data: [{ id: '1', title: 'Mock 1' }], cache: 'HIT' },
      error: null,
    })

    const { fetchFromRedisEdge } = await import('./edgeCache')
    const res = await fetchFromRedisEdge<{ id: string; title: string }[]>('published_tests')

    expect(mockInvoke).toHaveBeenCalledWith('cached-catalog', {
      body: { resource: 'published_tests' },
    })
    expect(res).toEqual([{ id: '1', title: 'Mock 1' }])
  })

  it('unwraps stringified JSON payloads safely', async () => {
    vi.stubEnv('VITE_USE_REDIS_CACHE', 'true')
    mockInvoke.mockResolvedValue({
      data: { data: JSON.stringify([{ id: '2' }]), cache: 'HIT' },
      error: null,
    })

    const { fetchFromRedisEdge } = await import('./edgeCache')
    const res = await fetchFromRedisEdge<{ id: string }[]>('published_tests')
    expect(res).toEqual([{ id: '2' }])
  })

  it('returns null on edge function error so callers fall back to Supabase', async () => {
    vi.stubEnv('VITE_USE_REDIS_CACHE', 'true')
    mockInvoke.mockResolvedValue({
      data: null,
      error: new Error('Edge unavailable'),
    })

    const { fetchFromRedisEdge } = await import('./edgeCache')
    const res = await fetchFromRedisEdge('published_tests')
    expect(res).toBeNull()
  })
})
