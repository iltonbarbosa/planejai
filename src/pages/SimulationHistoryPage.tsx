import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '@/components/shared/PageHero'
import { useSimulationStorage } from '@/hooks/useSimulationStorage'
import type { SimulationRecord } from '@/data/simulation'

export function SimulationHistoryPage() {
  const { getAllSimulations } = useSimulationStorage()
  const [simulations] = useState<SimulationRecord[]>(() => getAllSimulations())

  if (simulations.length === 0) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <PageHero 
          title="Histórico de Simulações"
          subtitle="Você ainda não possui simulações salvas."
        />
        <p className="text-center text-muted-foreground">
          Crie uma simulação para que apareça aqui.
        </p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <PageHero 
        title="Histórico de Simulações"
        subtitle={`Você tem ${simulations.length} simulação(ões) salva(s)`}
      />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {simulations.map((sim) => (
          <div 
            key={sim.id}
            className="rounded-lg border border-border bg-card p-4 hover:shadow-md transition"
          >
            <h3 className="font-semibold text-lg mb-2">{sim.goalName}</h3>
            
            <div className="space-y-1 text-sm text-muted-foreground mb-4">
              <p>Meta: R$ {sim.goalAmount}</p>
              <p>Prazo: {sim.goalDeadline} meses</p>
            </div>

            <Link
              to={`/resultado/${sim.id}`}
              className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded hover:opacity-90"
            >
              Ver Detalhes
            </Link>
          </div>
        ))}
      </div>
    </main>
  )
}