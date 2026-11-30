import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import FormCandidatura from '@/features/candidatura/FormCandidatura'

export default function CandidaturaPage() {
  const { id = '' } = useParams()
  return (
    <main className="mx-auto max-w-3xl px-5 py-7 sm:px-8 sm:py-9">
      <Link
        to="/home"
        className="mb-6 inline-flex items-center gap-1 text-sm text-slate-700 underline underline-offset-2 hover:text-sky-800"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Voltar à vitrine
      </Link>
      <h1 className="text-3xl font-bold">Candidatar equipe</h1>
      <p className="mt-2 text-sm text-slate-600">
        Monte a equipe e indique o professor responsável. Ele precisa aprovar a candidatura para o
        projeto começar.
      </p>
      <FormCandidatura key={id} projectId={id} />
    </main>
  )
}
