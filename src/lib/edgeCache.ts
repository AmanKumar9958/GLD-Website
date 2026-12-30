import { supabase } from './supabase'

const USE_REDIS_CACHE = import.meta.env.VITE_USE_REDIS_CACHE === 'true'

export type CachedResource =
  | 'published_tests'
  | 'test_with_questions'
  | 'published_typing_tests'
  | 'typing_test'
  | 'published_documents'

/**
 * Calls the shared Supabase Edge Function (`cached-catalog`) backed by Upstash Redis.
 * Returns `null` when disabled or if the Edge Function is unavailable so callers can
 * transparently fall back to direct Supabase queries.
 */
export async function fetchFromRedisEdge<T>(
  resource: CachedResource,
  params?: { testId?: string }
): Promise<T | null> {
  if (!USE_REDIS_CACHE) return null

  try {
    const { data, error } = await supabase.functions.invoke<{ data: T; cache?: string }>(
      'cached-catalog',
      {
        body: { resource, ...params },
      }
    )

    if (error || !data || data.data === undefined || data.data === null) {
      return null
    }

    if (typeof data.data === 'string') {
      try {
        return JSON.parse(data.data) as T
      } catch {
        return null
      }
    }

    return data.data
  } catch {
    return null
  }
}
