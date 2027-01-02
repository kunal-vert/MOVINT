import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { ApiError, apiRequest, isAbortError } from './apiClient'
import { fetchCheckpointEvents } from './checkpointEventsApi'
import { fetchTravelerByPassport, fetchTravelersPage } from './immigrationApi'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe('apiRequest response handling', () => {
  it('returns parsed JSON for HTTP 200 valid JSON', async () => {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ total_count: 2, events: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch

    const result = await fetchCheckpointEvents({ checkpointType: 'POLICE_POST' })
    assert.deepEqual(result, { total_count: 2, events: [] })
  })

  it('throws ApiError for HTTP 200 HTML response (SPA fallback)', async () => {
    globalThis.fetch = (async () =>
      new Response('<!doctype html><html><body>MOVINT</body></html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      })) as typeof fetch

    await assert.rejects(
      () => fetchCheckpointEvents({ checkpointType: 'POLICE_POST' }),
      (err: unknown) => {
        assert(err instanceof ApiError)
        assert.equal(err.status, 200)
        assert.match(err.message, /HTML instead of JSON/i)
        return true
      },
    )
  })

  it('throws ApiError for HTTP 200 HTML even without text/html header', async () => {
    globalThis.fetch = (async () =>
      new Response('  <!DOCTYPE html><html></html>', {
        status: 200,
      })) as typeof fetch

    await assert.rejects(
      () => apiRequest('/MOVINT/V2/CheckpointEvents', { fallbackError: 'fb' }),
      (err: unknown) => {
        assert(err instanceof ApiError)
        assert.equal(err.status, 200)
        assert.match(err.message, /HTML instead of JSON/i)
        return true
      },
    )
  })

  it('throws ApiError for HTTP 200 malformed JSON', async () => {
    globalThis.fetch = (async () =>
      new Response('{not-valid-json', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch

    await assert.rejects(
      () => apiRequest('/test', { fallbackError: 'fb' }),
      (err: unknown) => {
        assert(err instanceof ApiError)
        assert.equal(err.status, 200)
        assert.match(err.message, /invalid JSON/i)
        return true
      },
    )
  })

  it('throws ApiError for unexpected empty HTTP 200 body', async () => {
    globalThis.fetch = (async () =>
      new Response('', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })) as typeof fetch

    await assert.rejects(
      () => apiRequest('/test', { fallbackError: 'fb' }),
      (err: unknown) => {
        assert(err instanceof ApiError)
        assert.equal(err.status, 200)
        assert.match(err.message, /empty response/i)
        return true
      },
    )
  })

  it('returns null for HTTP 204 empty body', async () => {
    globalThis.fetch = (async () => new Response(null, { status: 204 })) as typeof fetch
    const result = await apiRequest('/empty', { fallbackError: 'fb' })
    assert.equal(result, null)
  })

  it('preserves 404, 422, and 500 error behavior', async () => {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ detail: 'Traveler not found' }), {
        status: 404,
      })) as typeof fetch
    await assert.rejects(
      () => fetchTravelerByPassport('NOPE'),
      (err: unknown) =>
        err instanceof ApiError && err.status === 404 && err.message === 'Traveler not found',
    )

    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          detail: [{ loc: ['body', 'passport_id'], msg: 'too short' }],
        }),
        { status: 422 },
      )) as typeof fetch
    await assert.rejects(
      () => apiRequest('/reg', { fallbackError: 'fb' }),
      (err: unknown) =>
        err instanceof ApiError && err.status === 422 && err.message === 'passport_id: too short',
    )

    globalThis.fetch = (async () =>
      new Response('<html>502 Bad Gateway</html>', { status: 500 })) as typeof fetch
    await assert.rejects(
      () => apiRequest('/boom', { fallbackError: 'Server failed' }),
      (err: unknown) =>
        err instanceof ApiError && err.status === 500 && err.message === 'Server failed',
    )
  })

  it('preserves network TypeError and AbortError propagation', async () => {
    globalThis.fetch = (async () => {
      throw new TypeError('Failed to fetch')
    }) as typeof fetch
    await assert.rejects(
      () => fetchTravelersPage({ page: 1, perPage: 10 }),
      (err: unknown) => err instanceof TypeError && !(err instanceof ApiError),
    )

    const controller = new AbortController()
    globalThis.fetch = (async (_url: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError')),
        )
      })) as typeof fetch
    const promise = fetchTravelersPage({ page: 1, perPage: 10, signal: controller.signal })
    controller.abort()
    await assert.rejects(() => promise, (err: unknown) => isAbortError(err))
  })
})
