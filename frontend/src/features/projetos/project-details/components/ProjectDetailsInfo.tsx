import { ArrowDownToLine, FileText, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Project, ProjectAttachment } from '@/service/projetos/types'
import { attachmentCategoryLabels } from '../constants'
import { getInitials } from '../utils'

function ProjectField({ label, value }: { label: string; value: string | null }) {
  if (!value) return null
  return (
    <div>
      <dt className="font-bold">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap text-slate-700">{value}</dd>
    </div>
  )
}

function AttachmentRow({
  attachment,
  onDownload,
  onRemove,
  isBusy,
}: {
  attachment: ProjectAttachment
  onDownload: (attachment: ProjectAttachment) => void
  onRemove: (attachment: ProjectAttachment) => void
  isBusy: boolean
}) {
  return (
    <li className="flex items-center gap-3 border-t border-slate-200 py-3 first:border-t-0">
      <span className="flex size-9 shrink-0 items-center justify-center bg-slate-950 text-xs font-bold text-white">
        {attachment.fileName.split('.').pop()?.toUpperCase() ?? 'FILE'}
      </span>
      <div className="min-w-0 flex-1">
        <p className="break-words font-medium">{attachment.fileName}</p>
        <p className="font-sans text-xs text-slate-500">
          {attachmentCategoryLabels[attachment.category]} · {attachment.uploadedBy.name}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Baixar ${attachment.fileName}`}
        disabled={isBusy}
        onClick={() => onDownload(attachment)}
      >
        <ArrowDownToLine aria-hidden="true" size={17} />
      </Button>
      {attachment.canDelete && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Remover ${attachment.fileName}`}
          disabled={isBusy}
          onClick={() => onRemove(attachment)}
        >
          <Trash2 aria-hidden="true" size={17} />
        </Button>
      )}
    </li>
  )
}

type ProjectDetailsInfoProps = {
  project: Project
  isBusy: boolean
  busyAction: string | null
  onOpenUpload: () => void
  onDownload: (attachment: ProjectAttachment) => void
  onRemove: (attachment: ProjectAttachment) => void
}

export default function ProjectDetailsInfo({
  project,
  isBusy,
  busyAction,
  onOpenUpload,
  onDownload,
  onRemove,
}: ProjectDetailsInfoProps) {
  const attachments = project.attachments ?? []

  return (
    <section
      aria-label="Informações do projeto"
      className="space-y-5 rounded-md border border-slate-200 p-6"
    >
      <dl className="space-y-4 text-sm">
        <ProjectField label="Qual é o problema" value={project.problem} />
        <ProjectField label="Quem é afetado" value={project.affected} />
        <ProjectField label="O que seria um bom resultado" value={project.expectedOutcome} />
        <ProjectField label="Como lidam com isso hoje" value={project.currentSituation} />
        <ProjectField label="Disponibilidade para reuniões" value={project.availability} />
      </dl>

      {project.contact && (
        <section aria-label="Contato do parceiro" className="border-t border-slate-200 pt-5">
          <h2 className="text-sm font-bold">Contato do parceiro</h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-950 font-sans text-sm text-white">
              {getInitials(project.contact.name)}
            </span>
            <div className="text-sm">
              <p className="font-medium">{project.contact.name}</p>
              <p className="text-slate-600">
                {project.contact.email}
                {project.contact.phone ? ` · ${project.contact.phone}` : ''}
              </p>
            </div>
          </div>
        </section>
      )}

      {project.statusReason && (
        <section aria-label="Motivo do status" className="border-t border-slate-200 pt-5">
          <h2 className="text-sm font-bold">Motivo</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{project.statusReason}</p>
        </section>
      )}

      {project.attachments !== null && (
        <section aria-label="Anexos" className="border-t border-slate-200 pt-5">
          <h2 className="text-sm font-bold">Anexos</h2>
          {attachments.length ? (
            <ul className="mt-2">
              {attachments.map((attachment) => (
                <AttachmentRow
                  key={attachment.id}
                  attachment={attachment}
                  onDownload={onDownload}
                  onRemove={onRemove}
                  isBusy={busyAction === `download-${attachment.id}` || isBusy}
                />
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-600">Nenhum anexo enviado.</p>
          )}

          {project.permissions.edit && (
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-none border-slate-950 text-slate-950 hover:bg-slate-50"
              disabled={isBusy}
              onClick={onOpenUpload}
            >
              <FileText aria-hidden="true" size={16} />
              Anexar arquivo
            </Button>
          )}
        </section>
      )}
    </section>
  )
}
