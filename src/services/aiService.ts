interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[]
    }
  }[]
}

interface GeminiErrorResponse {
  error?: {
    code?: number
    message?: string
    status?: string
  }
}

export interface InsightData {
  feasibility: {
    status: 'viable' | 'needs_adjustment' | 'unfeasible'
    content: string
  }
  diagnosis: {
    content: string
  }
  suggestions: {
    items: string[]
  }
  extraIncome: {
    items: string[]
  }
  investment: {
    items: string[]
  }
  motivation: {
    content: string
  }
}

export interface ConversationMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export const buildConversationPrompt = (
  simulation: Record<string, string>,
  question: string,
  history: ConversationMessage[],
) => {
  const contextEntries = [
    ['renda', simulation.income ?? ''],
    ['custos fixos', simulation.expenses ?? ''],
    ['dívidas', simulation.debts ?? ''],
    ['meta', simulation.goalName ?? ''],
    ['valor da meta', simulation.goalAmount ?? ''],
    ['prazo', simulation.goalDeadline ?? ''],
  ]

  const contextText = contextEntries
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => `- ${label}: ${value}`)
    .join('\n')

  const recentHistory = history.slice(-6).map((entry) => {
    const prefix = entry.role === 'user' ? 'Usuário' : 'Assistente'
    return `- ${prefix}: ${entry.content}`
  })

  return [
    'Você é um assistente financeiro prestativo e claro.',
    'Responda em português brasileiro, em até 120 palavras, de forma objetiva e prática.',
    'Contexto da simulação:',
    contextText || '- sem contexto adicional',
    '',
    'Histórico recente:',
    recentHistory.length ? recentHistory.join('\n') : '- Nenhum histórico ainda.',
    '',
    'Pergunta atual do usuário:',
    question,
    '',
    'Instruções: responda como se fosse uma conversa natural, sem usar markdown e sem listar muitos tópicos.',
  ].join('\n')
}

export const createMockConversationReply = (question: string) => {
  const normalizedQuestion = question.toLowerCase()

  if (normalizedQuestion.includes('econom') || normalizedQuestion.includes('mês')) {
    return 'Com base na sua simulação, o melhor caminho é economizar por mês de forma consistente e revisar os gastos fixos para chegar à meta com mais segurança.'
  }

  if (normalizedQuestion.includes('meta') || normalizedQuestion.includes('prazo')) {
    return 'Sua meta ainda pode ser alcançada, mas vale ajustar o prazo ou o valor reservado mensalmente para reduzir o risco financeiro na sua simulação.'
  }

  return 'A partir da sua simulação, eu recomendo manter o foco na economia mensal e revisar o orçamento para alcançar a meta com mais tranquilidade.'
}

const API_KEY = String(import.meta.env.VITE_GEMINI_API_KEY)
const MODEL_NAME = String(import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.0-flash')
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1/models/${MODEL_NAME}:generateContent?key=${API_KEY}`

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Mock de resposta para desenvolvimento quando cota está esgotada
const createMockInsight = (): InsightData => ({
  feasibility: {
    status: 'viable',
    content: 'Com base na análise, sua meta é atingível dentro do prazo estabelecido. Os números mostram um cenário favorável para alcançar seu objetivo financeiro.',
  },
  diagnosis: {
    content: 'Seu orçamento está bem estruturado com margem de economia. O percentual de comprometimento está dentro do esperado para atingir metas de curto prazo. Continue acompanhando seus gastos regularmente.',
  },
  suggestions: {
    items: [
      'Reduza gastos com alimentação fora de casa em 20%',
      'Negocie contas fixas (internet, telefone) anualmente',
      'Implante um método de controle de gastos semanal',
    ],
  },
  extraIncome: {
    items: [
      'Trabalho freelancer na sua área de expertise',
      'Venda de itens não utilizados online',
      'Aula particular ou consultoria em seu segmento',
    ],
  },
  investment: {
    items: [
      'Tesouro Direto (SELIC) para liquidez rápida',
      'CDB de banco digital com maior rentabilidade que poupança',
      'Fundo de renda fixa conservador para segurança',
    ],
  },
  motivation: {
    content: 'Seu plano é tangível e realizável! Com disciplina e pequenos ajustes, você alcançará sua meta. Cada mês economizado é um passo seguro em direção ao seu objetivo. 💪',
  },
})

export const shouldRetryRequest = (statusCode: number, attempt: number) => {
  if (statusCode === 429) {
    return attempt < 2
  }

  const retryableStatusCodes = [500, 502, 503, 504]
  return retryableStatusCodes.includes(statusCode) && attempt < 2
}

export const buildFriendlyErrorMessage = (rawMessage: string) => {
  const message = rawMessage.toLowerCase()

  if (message.includes('high demand') || message.includes('unavailable') || message.includes('temporarily')) {
    return 'O assistente financeiro está temporariamente indisponível. Tente novamente em instantes.'
  }

  if (message.includes('429') || message.includes('quota') || message.includes('rate limit')) {
    return 'A API do assistente está sobrecarregada. Tente novamente em alguns instantes.'
  }

  return 'Não foi possível gerar o diagnóstico agora. Tente novamente em alguns instantes.'
}

const parseErrorResponse = async (response: Response) => {
  try {
    const data = (await response.json()) as GeminiErrorResponse
    return data.error?.message ?? 'Erro desconhecido'
  } catch {
    return response.statusText || 'Erro desconhecido'
  }
}

const callGeminiAPI = async (prompt: string, attempt = 0) => {
  const response = await fetch(GEMINI_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  })

  if (!response.ok) {
    const errorMessage = await parseErrorResponse(response)

    // Se for erro 429 (cota esgotada), retorna null para ativar mock
    if (response.status === 429) {
      console.warn('⚠️ Cota de API esgotada. Usando dados simulados para desenvolvimento.')
      return null
    }

    if (shouldRetryRequest(response.status, attempt)) {
      await delay(800 * (attempt + 1))
      return callGeminiAPI(prompt, attempt + 1)
    }

    throw new Error(buildFriendlyErrorMessage(errorMessage))
  }

  return (await response.json()) as GeminiResponse
}

export const getInsight = async (prompt: string) => {
  const response = await callGeminiAPI(prompt)

  // Se houver erro de cota (response = null), retorna mock
  if (!response) {
    return createMockInsight()
  }

  const json = response.candidates[0].content.parts[0].text
  return JSON.parse(json) as InsightData
}

export const getConversationReply = async (
  simulation: Record<string, string>,
  question: string,
  history: ConversationMessage[],
) => {
  const prompt = buildConversationPrompt(simulation, question, history)
  const response = await callGeminiAPI(prompt)

  if (!response) {
    return createMockConversationReply(question)
  }

  const text = response.candidates[0].content.parts[0].text
  return text.replace(/```json|```/g, '').trim()
}