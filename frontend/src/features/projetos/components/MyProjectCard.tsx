import axios from 'axios'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { getProject } from '@/service/projetos/projects.service'
import type { MyProject, Project } from '@/service/projetos/types'
import { formatRelativeTime, getProjectStatusLabel } from '@/utils/projectFormatters'

export default function MyProjectCard({ project }: { project: MyProject }) {
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState<Project | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    let active = true
    setDetails(null)
    setError(null)
    getProject(project.id)
      .then((data) => {
        if (active) setDetails(data)
      })
      .catch((requestError: unknown) => {
        if (!active) return
        const message = axios.isAxiosError<{ error?: string }>(requestError)
          ? requestError.response?.data.error
          : null
        setError(message ?? 'Não foi possível carregar os detalhes do projeto.')
      })
    return () => {
      active = false
    }
  }, [open, project.id])

  return (
    <>
      <article className="border-t border-dotted border-slate-300 py-4">
        <p className="font-sans text-[10px] font-bold tracking-wide text-slate-700">
          {project.status === 'IN_PROGRESS' && 'EM ANDAMENTO · '}
          {getProjectStatusLabel(project)}
        </p>
        <h2 className="mt-2 text-base font-bold leading-snug text-slate-950">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-800"
          >
            {project.title}
          </button>
        </h2>
        <p className="mt-2 text-sm text-slate-700">
          {project.organization} · {project.partnerType}
        </p>
        {project.professor && (
          <p className="mt-1 text-sm text-slate-600">Professor: {project.professor.name}</p>
        )}
        {project.myRole && (
          <p className="mt-1 text-sm text-slate-600">Sua função: {project.myRole}</p>
        )}
        <p className="mt-1 font-sans text-xs text-slate-500">
          Atualizado {formatRelativeTime(project.updatedAt)}
        </p>
      </article>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogClose
            aria-label="Fechar detalhes do projeto"
            className="absolute right-4 top-4 p-1 text-slate-500 hover:text-slate-950"
          >
            <X aria-hidden="true" className="size-5" />
          </DialogClose>
          <DialogTitle className="pr-8 text-xl font-bold">{project.title}</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-slate-600">
            {project.organization}
          </DialogDescription>
          {error ? (
            <div className="mt-4">
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            </div>
          ) : details ? (
            <div className="mt-5 space-y-4 text-sm">
              <p className="font-sans font-bold">
                {details.status === 'IN_PROGRESS' && 'EM ANDAMENTO · '}
                {getProjectStatusLabel(details)}
              </p>
              <dl className="space-y-4">
                {[
                  ['Qual é o problema', details.problem],
                  ['Quem é afetado', details.affected],
                  ['O que seria um bom resultado', details.expectedOutcome],
                  ['Disponibilidade para reuniões', details.availability],
                ].map(([label, value]) =>
                  value ? (
                    <div key={label}>
                      <dt className="font-semibold">{label}</dt>
                      <dd className="mt-1 whitespace-pre-wrap text-slate-700">{value}</dd>
                    </div>
                  ) : null,
                )}
              </dl>
              {details.professor && <p>Professor: {details.professor.name}</p>}
              {details.semester && <p>Semestre: {details.semester}</p>}
              {details.team.length > 0 && (
                <section aria-label="Equipe">
                  <h3 className="font-semibold">Equipe</h3>
                  <ul className="mt-2 space-y-1">
                    {details.team.map((member) => (
                      <li key={member.id}>
                        {member.name} · {member.teamRole}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {details.statusReason && <p>Motivo: {details.statusReason}</p>}
            </div>
          ) : (
            <p role="status" className="mt-4 text-sm text-slate-600">
              Carregando detalhes...
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
