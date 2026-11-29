import { Button } from '@/components/ui/button'
import DemandCard from '@/features/demandas/DemandCard'
import DemandFormDialog from '@/features/demandas/DemandFormDialog'
import { useMyDemands } from '@/features/demandas/useMyDemands'

export default function MyDemands() {
  const { demands, isLoading, error, refresh } = useMyDemands()

  return (
    <main className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-9">
      <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
        Minhas demandas
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Acompanhe o status das demandas que você enviou. Um professor revisa cada uma antes de ela
        ir para a vitrine.
      </p>

      <div className="mt-5">
        <DemandFormDialog onCreated={refresh} />
      </div>

      <section aria-label="Minhas demandas" aria-live="polite" className="mt-4">
        {isLoading ? (
          <p role="status" className="py-6 text-sm text-slate-600">
            Carregando demandas...
          </p>
        ) : error ? (
          <div className="py-6">
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
            <Button variant="link" className="mt-2 px-0" onClick={() => void refresh()}>
              Tentar novamente
            </Button>
          </div>
        ) : demands.length ? (
          <div className="grid grid-cols-1 gap-x-6 md:grid-cols-3">
            {demands.map((demand) => (
              <DemandCard key={demand.id} demand={demand} onDeleted={refresh} />
            ))}
          </div>
        ) : (
          <p className="py-6 text-sm text-slate-600">
            Você ainda não enviou nenhuma demanda. Clique em “Nova demanda” para começar.
          </p>
        )}
      </section>
    </main>
  )
}
