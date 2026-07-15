import { describe, expect, it } from 'vitest'

import { shouldSkipInsightRequest } from './insightRequestGuard'

describe('shouldSkipInsightRequest', () => {
  it('returns false when there is no previous request for the same key', () => {
    expect(
      shouldSkipInsightRequest({
        requestKey: 'sim-1',
        lastRequestKey: null,
        lastRequestAt: null,
        now: 1000,
      }),
    ).toBe(false)
  })

  it('returns true when the same request is repeated within the cooldown window', () => {
    expect(
      shouldSkipInsightRequest({
        requestKey: 'sim-1',
        lastRequestKey: 'sim-1',
        lastRequestAt: 900,
        now: 1000,
        cooldownMs: 200,
      }),
    ).toBe(true)
  })

  it('returns false when the request key changes', () => {
    expect(
      shouldSkipInsightRequest({
        requestKey: 'sim-2',
        lastRequestKey: 'sim-1',
        lastRequestAt: 900,
        now: 1000,
        cooldownMs: 200,
      }),
    ).toBe(false)
  })
})
