import { describe, expect, it } from 'vitest'

import { buildFriendlyErrorMessage, shouldRetryRequest } from './aiService'

describe('buildFriendlyErrorMessage', () => {
  it('returns a friendly message for temporary AI overload errors', () => {
    expect(buildFriendlyErrorMessage('This model is currently experiencing high demand.')).toBe(
      'O assistente financeiro está temporariamente indisponível. Tente novamente em instantes.',
    )
  })

  it('returns a generic message for unknown errors', () => {
    expect(buildFriendlyErrorMessage('Erro inesperado')).toBe(
      'Não foi possível gerar o diagnóstico agora. Tente novamente em alguns instantes.',
    )
  })
})

describe('shouldRetryRequest', () => {
  it('retries transient server errors', () => {
    expect(shouldRetryRequest(503, 0)).toBe(true)
    expect(shouldRetryRequest(429, 1)).toBe(true)
  })

  it('stops retrying after the maximum attempts', () => {
    expect(shouldRetryRequest(503, 2)).toBe(false)
  })
})
