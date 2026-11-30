import axios from 'axios'
import { Info, X } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import {
  approveApplication,
  approveDemand,
  getProject,
  rejectApplication,
  rejectDemand,
} from '@/service/projetos/projects.service'
import type { Project } from '@/service/projetos/types'

type ReviewType = 'demand' | 'application'

type PendingReviewDialogProps = {
  type: ReviewType
  projectId: string
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdated: () => Promise<void>
}

function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data.error ?? fallback
  }
  return fallback
}

function formatDate(date: string) {
  const timestamp = Date.parse(date)
  return Number.isNaN(timestamp)
    ? 'data indisponível'
    : new Intl.DateTimeFormat('pt-BR').format(timestamp)
}

function ProjectInformation({ project, type }: { project: Project; type: ReviewType }) {
  const details = [
    { label: 'Qual é o problema?', value: project.problem },
    { label: 'Quem é afetado por ele?', value: project.affected },
    ...(project.currentSituation
      ? [{ label: 'Como lidam com isso hoje?', value: project.currentSituation }]
      : []),
    { label: 'O que seria um bom resultado?', value: project.expectedOutcome },
    ...(project.availability
      ? [{ label: 'Disponibilidade para reuniões', value: project.availability }]
      : []),
  ]

  return (
    <div className="space-y-5">
      <section>
        <p className="font-sans text-xs font-bold tracking-wide text-slate-500">
          {project.status === 'IN_REVIEW' ? 'EM ANÁLISE' : 'CANDIDATURA EM ANÁLISE'}
        </p>
        <h2 className="mt-2 text-2xl font-bold">{project.title}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {project.organization} · {project.partnerType} · enviada em{' '}
          {formatDate(project.createdAt)}
        </p>
      </section>

      <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm font-bold">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{value}</dd>
          </div>
        ))}
      </dl>

      {type === 'application' && (
        <section className="border-t border-slate-200 pt-4">
          <h3 className="font-bold">Candidatura da equipe</h3>
          {project.application ? (
            <div className="mt-2 space-y-3 text-sm text-slate-700">
              <p>
                <strong>Responsável:</strong>{' '}
                {project.application.applicant?.name ?? 'Não informado'}
              </p>
              <p>
                <strong>Disciplina e semestre:</strong> {project.application.discipline} ·{' '}
                {project.application.semester}
              </p>
              <ul className="space-y-1">
                {project.application.team.map((member) => (
                  <li key={member.id}>
                    {member.name} · {member.teamRole}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p role="alert" className="mt-2 text-sm text-red-700">
              Os dados da candidatura não estão disponíveis.
            </p>
          )}
        </section>
      )}

      {project.contact && (
        <section className="border-t border-slate-200 pt-4">
          <h3 className="font-bold">Contato do parceiro</h3>
          <p className="mt-1 text-sm text-slate-700">{project.contact.name}</p>
          <p className="text-sm text-slate-600">
            {project.contact.email}
            {project.contact.phone ? ` · ${project.contact.phone}` : ''}
          </p>
          <p className="mt-1 text-xs text-slate-500">Visível só para alunos e professores.</p>
        </section>
      )}

      <div className="flex items-start gap-3 bg-slate-100 p-4 text-sm text-slate-800">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>
          {type === 'demand'
            ? 'Ao aprovar, a demanda vai para Disponíveis e aparece na vitrine para as equipes de alunos.'
            : 'Ao aprovar, a equipe inicia o projeto na fase de requisitos.'}
        </p>
      </div>
    </div>
  )
}

export default function PendingReviewDialog({
  type,
  projectId,
  title,
  open,
  onOpenChange,
  onUpdated,
}: PendingReviewDialogProps) {
  const [project, setProject] = useState<Project | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    let active = true
    setProject(null)
    setLoadError(null)
    setIsLoading(true)
    getProject(projectId)
      .then((result) => {
        if (active) setProject(result)
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(getErrorMessage(error, 'Não foi possível carregar os detalhes.'))
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [open, projectId])

  async function handleApprove() {
    if (isSubmitting) return
    setIsSubmitting(true)
    setActionError(null)
    try {
      if (type === 'demand') await approveDemand(projectId)
      else await approveApplication(projectId)
      onOpenChange(false)
      await onUpdated()
    } catch (error: unknown) {
      setActionError(getErrorMessage(error, 'Não foi possível aprovar. Tente novamente.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleReject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setActionError(null)
    try {
      if (type === 'demand') {
        const trimmedReason = reason.trim()
        await rejectDemand(projectId, trimmedReason ? { reason: trimmedReason } : {})
      } else {
        await rejectApplication(projectId)
      }
      setConfirmOpen(false)
      onOpenChange(false)
      await onUpdated()
    } catch (error: unknown) {
      setActionError(getErrorMessage(error, 'Não foi possível recusar. Tente novamente.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && isSubmitting) return
          onOpenChange(nextOpen)
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogClose
            aria-label="Fechar revisão"
            className="absolute right-4 top-4 rounded-sm p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-5" />
          </DialogClose>
          <div className="pr-8">
            <DialogTitle className="text-xl font-bold">
              {type === 'demand' ? 'Revisar demanda' : 'Revisar candidatura'}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Analise os dados enviados antes de aprovar ou recusar.
            </DialogDescription>
          </div>

          {isLoading ? (
            <p role="status" className="mt-6 text-sm text-slate-600">
              Carregando detalhes...
            </p>
          ) : loadError ? (
            <p role="alert" className="mt-6 text-sm text-red-700">
              {loadError}
            </p>
          ) : project ? (
            <div className="mt-6">
              <ProjectInformation project={project} type={type} />
              {actionError && (
                <p role="alert" className="mt-4 text-sm text-red-700">
                  {actionError}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-red-700 hover:bg-red-50 hover:text-red-800"
                  disabled={isSubmitting}
                  onClick={() => {
                    setActionError(null)
                    setConfirmOpen(true)
                  }}
                >
                  Recusar {type === 'demand' ? 'demanda' : 'candidatura'}
                </Button>
                <Button
                  type="button"
                  className="bg-sky-800 hover:bg-sky-900"
                  disabled={isSubmitting}
                  onClick={() => void handleApprove()}
                >
                  {isSubmitting
                    ? 'Aprovando...'
                    : `Aprovar ${type === 'demand' ? 'demanda' : 'candidatura'}`}
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={confirmOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && isSubmitting) return
          setConfirmOpen(nextOpen)
          if (!nextOpen) setActionError(null)
        }}
      >
        <DialogContent className="max-w-md">
          <DialogClose
            aria-label="Fechar confirmação"
            className="absolute right-4 top-4 rounded-sm p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-5" />
          </DialogClose>
          <DialogTitle className="pr-8 text-xl font-bold">
            Recusar {type === 'demand' ? 'demanda' : 'candidatura'}?
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-slate-600">
            {title} · {project?.organization}
          </DialogDescription>
          <form onSubmit={handleReject}>
            {type === 'demand' ? (
              <>
                <label
                  htmlFor={`rejection-reason-${projectId}`}
                  className="mt-5 block text-sm font-medium"
                >
                  Motivo (opcional)
                </label>
                <Textarea
                  id={`rejection-reason-${projectId}`}
                  maxLength={500}
                  rows={3}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="mt-2"
                />
                <p className="mt-2 text-xs text-slate-500">
                  O parceiro verá o motivo em Minhas demandas.
                </p>
              </>
            ) : (
              <p className="mt-4 text-sm text-slate-600">
                A candidatura será removida e o projeto voltará para a vitrine.
              </p>
            )}
            {actionError && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {actionError}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                disabled={isSubmitting}
                onClick={() => setConfirmOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="destructive" disabled={isSubmitting}>
                {isSubmitting
                  ? 'Enviando...'
                  : `Recusar ${type === 'demand' ? 'demanda' : 'candidatura'}`}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
