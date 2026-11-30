import { Menu } from '@base-ui/react/menu'
import axios from 'axios'
import { MoreVertical, Send, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { deleteDemand, getProject } from '@/service/projetos/projects.service'
import type { MyDemand, Project, ProjectCard } from '@/service/projetos/types'
import { formatRelativeTime, getProjectStatusLabel } from '@/utils/projectFormatters'

function getRequestError(error: unknown) {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    return error.response?.data.error ?? 'Não foi possível apagar a demanda. Tente novamente.'
  }
  return 'Não foi possível apagar a demanda. Tente novamente.'
}

function DemandDetails({ demand }: { demand: Project }) {
  const details = [
    { label: 'Qual é o problema?', value: demand.problem },
    { label: 'Quem é afetado por ele?', value: demand.affected },
    { label: 'Como vocês lidam com isso hoje?', value: demand.currentSituation },
    { label: 'O que seria um bom resultado?', value: demand.expectedOutcome },
    { label: 'Disponibilidade para reuniões', value: demand.availability },
  ]

  return (
    <DialogContent>
      <DialogClose
        aria-label="Fechar detalhes da demanda"
        className="absolute right-4 top-4 rounded-sm p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X aria-hidden="true" className="size-5" />
      </DialogClose>
      <div className="pr-8">
        <p
          className={`font-sans text-xs font-bold tracking-wide ${
            demand.status === 'REJECTED' ? 'text-red-700' : 'text-sky-800'
          }`}
        >
          {getProjectStatusLabel(demand, 'demand')}
        </p>
        <DialogTitle className="mt-2 text-xl font-bold">{demand.title}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-slate-600">
          Enviada em {new Intl.DateTimeFormat('pt-BR').format(new Date(demand.createdAt))}
        </DialogDescription>
      </div>

      <dl className="mt-6 space-y-4">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm font-semibold text-slate-900">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
              {value?.trim() || 'Não informado'}
            </dd>
          </div>
        ))}
      </dl>

      {demand.status === 'REJECTED' && demand.statusReason && (
        <p className="mt-5 border-l-2 border-red-500 pl-3 text-sm text-slate-700">
          <strong className="font-semibold">Motivo da rejeição:</strong> {demand.statusReason}
        </p>
      )}
    </DialogContent>
  )
}

export default function DemandCard({
  demand,
  onDeleted,
}: {
  demand: MyDemand
  onDeleted: () => Promise<void>
}) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [projectDetails, setProjectDetails] = useState<Project | null>(null)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [detailsError, setDetailsError] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const statusColor =
    demand.status === 'REJECTED'
      ? 'text-red-700'
      : demand.status === 'IN_REVIEW'
        ? 'text-slate-600'
        : 'text-sky-800'

  async function handleOpenDetails() {
    setDetailsOpen(true)
    setProjectDetails(null)
    setDetailsError(null)
    setIsLoadingDetails(true)
    try {
      setProjectDetails(await getProject(demand.id))
    } catch (error: unknown) {
      setDetailsError(
        axios.isAxiosError<{ error?: string }>(error)
          ? (error.response?.data.error ?? 'Não foi possível carregar os detalhes da demanda.')
          : 'Não foi possível carregar os detalhes da demanda.',
      )
    } finally {
      setIsLoadingDetails(false)
    }
  }

  async function handleDelete() {
    if (isDeleting) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteDemand(demand.id)
      setConfirmOpen(false)
      await onDeleted()
    } catch (error: unknown) {
      setDeleteError(getRequestError(error))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <article className="relative border-t border-dotted border-slate-300 py-4">
        <button
          type="button"
          onClick={() => void handleOpenDetails()}
          aria-label={`Ver detalhes da demanda: ${demand.title}`}
          className="block w-full rounded-sm pr-10 text-left outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
        >
          <p className={`font-sans text-[10px] font-bold tracking-wide ${statusColor}`}>
            {getProjectStatusLabel(demand, 'demand')}
          </p>
          <h2 className="mt-2 text-base font-bold leading-snug text-slate-950">{demand.title}</h2>
          <p className="mt-2 text-sm text-slate-700">
            {demand.teamSize > 0
              ? `Equipe de ${demand.teamSize} ${demand.teamSize === 1 ? 'aluno' : 'alunos'}`
              : demand.organization}
            {demand.professor ? ` · Prof. ${demand.professor.name}` : ''}
          </p>
          {demand.status === 'REJECTED' && demand.statusReason && (
            <p className="mt-2 text-sm text-slate-600">Motivo: {demand.statusReason}</p>
          )}
          <p className="mt-1 font-sans text-xs text-slate-500">
            Atualizado {formatRelativeTime(demand.updatedAt)}
          </p>
        </button>

        {demand.canRemove && (
          <Menu.Root>
            <Menu.Trigger
              aria-label={`Ações da demanda: ${demand.title}`}
              className="absolute right-0 top-3 inline-flex size-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
            >
              <MoreVertical aria-hidden="true" className="size-5" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-50">
                <Menu.Popup className="min-w-40 rounded-md border border-slate-200 bg-white p-1 font-sans text-sm text-slate-950 shadow-lg outline-none">
                  <Menu.Item
                    onClick={() => {
                      setDeleteError(null)
                      setConfirmOpen(true)
                    }}
                    className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-red-700 outline-none data-highlighted:bg-red-50"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Apagar demanda
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        )}
      </article>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        {projectDetails ? (
          <DemandDetails demand={projectDetails} />
        ) : (
          <DialogContent>
            <DialogClose
              aria-label="Fechar detalhes da demanda"
              className="absolute right-4 top-4 rounded-sm p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="size-5" />
            </DialogClose>
            <DialogTitle className="pr-8 text-xl font-bold">{demand.title}</DialogTitle>
            {isLoadingDetails ? (
              <p role="status" className="mt-4 text-sm text-slate-600">
                Carregando detalhes...
              </p>
            ) : (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {detailsError}
              </p>
            )}
          </DialogContent>
        )}
      </Dialog>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open)
          if (!open) setDeleteError(null)
        }}
      >
        <DialogContent className="max-w-md">
          <DialogClose
            aria-label="Fechar confirmação"
            className="absolute right-4 top-4 rounded-sm p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-5" />
          </DialogClose>
          <DialogTitle className="pr-8 text-xl font-bold">Apagar demanda?</DialogTitle>
          <DialogDescription className="mt-2 text-sm text-slate-600">
            A demanda “{demand.title}” será removida. Esta ação não pode ser desfeita.
          </DialogDescription>
          {deleteError && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {deleteError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setConfirmOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={() => void handleDelete()}
            >
              <Send aria-hidden="true" className="rotate-180" />
              {isDeleting ? 'Apagando...' : 'Apagar'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
