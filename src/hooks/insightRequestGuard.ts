export interface InsightRequestGuardParams {
  requestKey: string
  lastRequestKey: string | null
  lastRequestAt: number | null
  now: number
  cooldownMs?: number
}

export const shouldSkipInsightRequest = ({
  requestKey,
  lastRequestKey,
  lastRequestAt,
  now,
  cooldownMs = 15000,
}: InsightRequestGuardParams) => {
  if (!lastRequestKey || !lastRequestAt) {
    return false
  }

  if (lastRequestKey !== requestKey) {
    return false
  }

  return now - lastRequestAt < cooldownMs
}
