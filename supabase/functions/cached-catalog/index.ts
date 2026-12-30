import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cache-secret',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}

const DEFAULT_TTL_SECONDS = 300 // 5 minutes

type ResourceName =
  | 'published_tests'
  | 'test_with_questions'
  | 'published_typing_tests'
  | 'typing_test'
  | 'published_documents'
  | 'invalidate'

interface RequestPayload {
  resource?: ResourceName
  testId?: string
  keys?: string[]
}

async function redisGet<T>(url: string, token: string, key: string): Promise<T | null> {
  try {
    const res = await fetch(`${url}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return null
    const json = await res.json()
    if (!json?.result) return null
    let parsed = typeof json.result === 'string' ? JSON.parse(json.result) : json.result
    if (typeof parsed === 'string') {
      parsed = JSON.parse(parsed)
    }
    return parsed as T
  } catch {
    return null
  }
}

async function redisSet(
  url: string,
  token: string,
  key: string,
  value: unknown,
  ttlSeconds = DEFAULT_TTL_SECONDS
): Promise<void> {
  try {
    await fetch(`${url}/set/${encodeURIComponent(key)}?EX=${ttlSeconds}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(value),
    })
  } catch {
    // Non-fatal: cache write failure should never fail the request
  }
}

async function redisDel(url: string, token: string, keys: string[]): Promise<void> {
  if (!keys.length) return
  try {
    await fetch(`${url}/del/${keys.map(encodeURIComponent).join('/')}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch {
    // Ignore
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const redisUrl = (Deno.env.get('UPSTASH_REDIS_REST_URL') ?? '').replace(/\/+$/, '')
    const redisToken = Deno.env.get('UPSTASH_REDIS_REST_TOKEN') ?? ''
    const hasRedis = Boolean(redisUrl && redisToken)

    let payload: RequestPayload = {}
    if (req.method === 'GET') {
      const url = new URL(req.url)
      payload = {
        resource: (url.searchParams.get('resource') as ResourceName) || undefined,
        testId: url.searchParams.get('testId') || undefined,
      }
    } else {
      payload = (await req.json().catch(() => ({}))) as RequestPayload
    }

    const { resource, testId } = payload
    if (!resource) {
      return new Response(JSON.stringify({ error: 'Missing resource parameter' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Optional cache invalidation endpoint
    if (resource === 'invalidate') {
      const expectedSecret = Deno.env.get('CACHE_INVALIDATION_SECRET')
      const providedSecret = req.headers.get('x-cache-secret')
      if (expectedSecret && providedSecret !== expectedSecret) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      if (hasRedis) {
        const defaultKeys = [
          'gld:v2:published_tests',
          'gld:v2:published_typing_tests',
          'gld:v2:published_documents',
        ]
        await redisDel(redisUrl, redisToken, payload.keys?.length ? payload.keys : defaultKeys)
      }

      return new Response(JSON.stringify({ ok: true, invalidated: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let cacheKey = ''
    if (resource === 'published_tests') cacheKey = 'gld:v2:published_tests'
    else if (resource === 'published_typing_tests') cacheKey = 'gld:v2:published_typing_tests'
    else if (resource === 'published_documents') cacheKey = 'gld:v2:published_documents'
    else if (resource === 'test_with_questions' && testId) cacheKey = `gld:v2:test:${testId}`
    else if (resource === 'typing_test' && testId) cacheKey = `gld:v2:typing_test:${testId}`
    else {
      return new Response(JSON.stringify({ error: 'Invalid resource or missing testId' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 1. Try Redis first
    if (hasRedis) {
      const cached = await redisGet<unknown>(redisUrl, redisToken, cacheKey)
      if (cached !== null) {
        return new Response(JSON.stringify({ data: cached, cache: 'HIT' }), {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'X-Cache': 'HIT',
          },
        })
      }
    }

    // 2. Cache miss -> query Supabase Postgres
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: req.headers.get('Authorization')
          ? { Authorization: req.headers.get('Authorization')! }
          : {},
      },
    })

    let resultData: unknown = null

    if (resource === 'published_tests') {
      const { data: tests, error } = await supabase
        .from('mock_tests')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      const list = tests ?? []

      if (list.length === 0) {
        resultData = []
      } else {
        const testIds = list.map((t: { id: string }) => t.id)
        const { data: questions, error: qErr } = await supabase
          .from('test_questions')
          .select('test_id')
          .in('test_id', testIds)

        const countMap: Record<string, number> = {}
        if (!qErr && questions) {
          questions.forEach((q: { test_id: string }) => {
            countMap[q.test_id] = (countMap[q.test_id] || 0) + 1
          })
        }

        resultData = list.map((t: { id: string }) => ({
          ...t,
          questions_count: countMap[t.id] || 0,
        }))
      }
    } else if (resource === 'test_with_questions') {
      const [{ data: test, error: tErr }, { data: questions, error: qErr }] = await Promise.all([
        supabase.from('mock_tests').select('*').eq('id', testId!).maybeSingle(),
        supabase
          .from('test_questions')
          .select('*')
          .eq('test_id', testId!)
          .order('order_index', { ascending: true }),
      ])
      if (tErr) throw tErr
      if (qErr) throw qErr
      resultData = { test, questions: questions ?? [] }
    } else if (resource === 'published_typing_tests') {
      const { data, error } = await supabase
        .from('typing_tests')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
      if (error) throw error
      resultData = data ?? []
    } else if (resource === 'typing_test') {
      const { data, error } = await supabase
        .from('typing_tests')
        .select('*')
        .eq('id', testId!)
        .maybeSingle()
      if (error) throw error
      resultData = data
    } else if (resource === 'published_documents') {
      const { data, error } = await supabase
        .from('student_documents')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
      if (error) throw error
      resultData = data ?? []
    }

    // 3. Populate Redis asynchronously
    if (hasRedis && resultData !== null) {
      await redisSet(redisUrl, redisToken, cacheKey, resultData, DEFAULT_TTL_SECONDS)
    }

    return new Response(
      JSON.stringify({ data: resultData, cache: hasRedis ? 'MISS' : 'BYPASS' }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'X-Cache': hasRedis ? 'MISS' : 'BYPASS',
        },
      }
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
