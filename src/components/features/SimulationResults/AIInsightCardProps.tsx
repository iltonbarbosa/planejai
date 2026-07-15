import 'react-loading-skeleton/dist/skeleton.css'

import { LoaderCircle, SendHorizonal, Sparkles } from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import Skeleton from 'react-loading-skeleton'

import { Button } from '@/components/shared/Button'
import { Input } from '@/components/shared/Input'
import type { SimulationRecord } from '@/data/simulation'
import { useInsight } from '@/hooks/useInsight'
import { useSimulationStorage } from '@/hooks/useSimulationStorage'
import { getConversationReply, type ConversationMessage } from '@/services/aiService'

import { Error as InsightError } from '../insights/Error'
import { Content } from '../insights/Content'

interface AIInsightCardProps {
  simulationId: string
}

export function AIInsightsCard({ simulationId }: AIInsightCardProps) {
  const { insight, isLoading, error, fetchInsight } = useInsight(simulationId)
  const { getFormData, updateSimulation } = useSimulationStorage()

  const [messages, setMessages] = useState<ConversationMessage[]>(() => {
    const simulation = getFormData(simulationId)
    return Array.isArray(simulation?.aiConversation)
      ? simulation.aiConversation
      : []
  })
  const [draft, setDraft] = useState('')
  const [isAsking, setIsAsking] = useState(false)
  const [conversationError, setConversationError] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const persistConversation = useCallback(
    (nextMessages: ConversationMessage[]) => {
      const simulation = getFormData(simulationId)

      if (!simulation) {
        return
      }

      setMessages(nextMessages)
      updateSimulation(simulationId, {
        ...(simulation as SimulationRecord),
        aiConversation: nextMessages,
      })
    },
    [getFormData, simulationId, updateSimulation],
  )

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isAsking])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const question = draft.trim()

    if (!question || isAsking) {
      return
    }

    const userMessage: ConversationMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
      createdAt: new Date().toISOString(),
    }

    const nextMessages = [...messages, userMessage]
    persistConversation(nextMessages)
    setDraft('')
    setConversationError(null)
    setIsAsking(true)

    try {
      const simulation = getFormData(simulationId)

      if (!simulation) {
        throw new Error('Simulação não encontrada.')
      }

      const reply = await getConversationReply(simulation, question, nextMessages)

      const assistantMessage: ConversationMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: reply,
        createdAt: new Date().toISOString(),
      }

      persistConversation([...nextMessages, assistantMessage])
    } catch (error) {
      setConversationError(
        error instanceof Error
          ? error.message
          : 'Não foi possível responder sua pergunta agora.',
      )
    } finally {
      setIsAsking(false)
    }
  }

  return (
    <div className="bg-card order-2 rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)] lg:order-1 lg:col-span-2">
      <div className="mb-3 flex items-center gap-1.5">
        <span>✨</span>
        <span className="text-primary text-xs font-semibold tracking-widest uppercase">
          Insight Financeiro Personalizado
        </span>
      </div>

      {isLoading && (
        <div className="flex">
          <Skeleton
            count={10.5}
            baseColor="var(--color-skeleton-base)"
            highlightColor="var(--color-skeleton-highlight)"
            className="mb-3 flex rounded-lg"
            containerClassName="flex-1"
            inline
          />
        </div>
      )}
      {!isLoading && error && (
        <InsightError
          simulationId={simulationId}
          message={error}
          onRetry={() => {
            fetchInsight(simulationId)
          }}
        />
      )}
      {!isLoading && insight && !error && <Content insight={insight} />}

      <div className="mt-6 rounded-2xl border border-border/70 bg-background/60 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="text-primary" size={16} />
            <span className="text-foreground text-sm font-semibold">
              Perguntas sobre a simulação
            </span>
          </div>
          <span className="text-muted-foreground text-xs">
            {messages.length} {messages.length === 1 ? 'mensagem' : 'mensagens'}
          </span>
        </div>

        <div className="max-h-72 space-y-3 overflow-y-auto pr-2">
          {messages.length === 0 && !isAsking && !conversationError && (
            <p className="text-muted-foreground text-sm">
              Faça uma pergunta e a IA responderá com base nos seus dados da simulação.
            </p>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${message.role === 'user' ? 'ml-auto bg-primary text-primary-foreground' : 'bg-card text-foreground'}`}
            >
              <p>{message.content}</p>
            </div>
          ))}

          {isAsking && (
            <div className="flex max-w-[90%] items-center gap-2 rounded-2xl bg-card px-3 py-2 text-sm text-muted-foreground">
              <LoaderCircle className="animate-spin" size={16} />
              <span>A IA está respondendo...</span>
            </div>
          )}

          {conversationError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300">
              {conversationError}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Pergunte algo sobre sua simulação"
            autoFocus={false}
            maxLength={280}
          />
          <Button type="submit" variant="primary" icon={SendHorizonal} className="sm:w-40">
            Enviar
          </Button>
        </form>
      </div>
    </div>
  )
}