import { Button } from '@/components/ui/button'
import PendingReviewCard from '@/features/pendencias/PendingReviewCard'
import { usePendingProjects } from '@/features/pendencias/usePendingProjects'

export default function PendingReviews() {
  const { demands, applications, isLoading, error, refresh } = usePendingProjects()

  return (
    <main className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-9">
      <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Pendências</h1>
      <p className="mt-2 text-sm text-slate-600">
        Demandas para revisar e candidaturas em que você foi indicado.
      </p>

      {error && (
        <div className="mt-5">
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
          <Button variant="link" className="mt-2 px-0" onClick={() => void refresh()}>
            Tentar novamente
          </Button>
        </div>
      )}

      {isLoading ? (
        <p role="status" className="py-8 text-sm text-slate-600">
          Carregando pendências...
        </p>
      ) : (
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <section aria-labelledby="pending-demands-heading">
            <h2 id="pending-demands-heading" className="mb-3 text-sm font-semibold">
              Demandas em análise ({demands.length})
            </h2>
            <div className="space-y-2">
              {demands.map((demand) => (
                <PendingReviewCard
                  key={demand.id}
                  type="demand"
                  item={demand}
                  onUpdated={refresh}
                />
              ))}
              {!demands.length && (
                <p className="border border-dashed border-slate-300 p-4 text-sm text-slate-600">
                  Nenhuma demanda aguardando revisão.
                </p>
              )}
            </div>
          </section>

          <section aria-labelledby="pending-applications-heading">
            <h2 id="pending-applications-heading" className="mb-3 text-sm font-semibold">
              Candidaturas ({applications.length})
            </h2>
            <div className="space-y-2">
              {applications.map((application) => (
                <PendingReviewCard
                  key={application.id}
                  type="application"
                  item={application}
                  onUpdated={refresh}
                />
              ))}
              {!applications.length && (
                <p className="border border-dashed border-slate-300 p-4 text-sm text-slate-600">
                  Nenhuma candidatura aguardando revisão.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
