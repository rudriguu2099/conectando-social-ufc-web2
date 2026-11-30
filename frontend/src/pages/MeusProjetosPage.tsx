import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import MyProjectCard from '@/features/projetos/components/MyProjectCard'
import { useMyProjects } from '@/features/projetos/useMyProjects'

export default function MeusProjetosPage() {
  const { state } = useLocation()
  const { projects, isLoading, error, refresh } = useMyProjects()
  return (
    <main className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-9">
      <Link
        to="/home"
        className="mb-5 inline-flex items-center gap-1 text-sm text-slate-700 underline underline-offset-2 hover:text-sky-800"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Vitrine
      </Link>

      <h1 className="mt-6 text-4xl font-bold">Meus projetos</h1>

      <p className="mt-3 text-base text-slate-600">
        Acompanhe os projetos dos quais você participa.
      </p>

      {state?.applicationSubmitted === true && (
        <p
          role="status"
          className="mt-5 rounded-md border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900"
        >
          Candidatura enviada. Aguarde a aprovação do professor responsável.
        </p>
      )}
      <section aria-label="Lista de projetos" aria-live="polite" className="mt-8">
        {isLoading ? (
          <p role="status" className="py-6 text-sm text-slate-600">
            Carregando projetos...
          </p>
        ) : error ? (
          <div className="py-6">
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
            <Button variant="link" className="mt-2 px-0" onClick={refresh}>
              Tentar novamente
            </Button>
          </div>
        ) : projects.length ? (
          <div className="grid grid-cols-1 gap-x-6 md:grid-cols-3">
            {projects.map((project) => (
              <MyProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-slate-200 p-8 text-center">
            <h2 className="text-xl font-semibold">Você ainda não participa de projetos</h2>

            <p className="mt-2 text-slate-600">
              Explore a aba de vitrine para conhecer as oportunidades disponíveis.
            </p>

            <Link
              to="/home"
              className="mt-6 inline-block bg-sky-800 px-6 py-3 font-sans text-sm font-medium text-white hover:bg-sky-900"
            >
              Explorar vitrine
            </Link>
          </div>
        )}
      </section>
    </main>
  )
}
