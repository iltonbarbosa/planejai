import { describe, expect, it } from 'vitest'

import {
  buildConversationPrompt,
  buildFriendlyErrorMessage,
  createMockConversationReply,
  shouldRetryRequest,
} from './aiService'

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

describe('buildConversationPrompt', () => {
  it('includes the simulation context and the current question', () => {
    const prompt = buildConversationPrompt(
      {
        income: '5000',
        expenses: '2000',
        debts: '500',
        goalName: 'Viagem',
        goalAmount: '15000',
        goalDeadline: '12',
      },
      'Quanto eu preciso economizar por mês?',
      [{ id: '1', role: 'user', content: 'Oi', createdAt: '2024-01-01' }],
    )

    expect(prompt).toContain('Viagem')
    expect(prompt).toContain('Quanto eu preciso economizar por mês?')
    expect(prompt).toContain('Histórico recente')
  })
})

describe('createMockConversationReply', () => {
  it('returns a clear fallback answer for user questions', () => {
    const reply = createMockConversationReply('Quanto eu preciso economizar por mês?')

    expect(reply).toContain('economizar por mês')
    expect(reply).toContain('simulação')
  })
})
