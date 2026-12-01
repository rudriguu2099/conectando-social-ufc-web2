import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { localStorageKeys } from '@/app/config/localStorageKeys'
import { Button } from '@/components/ui/button'
import type { ProjectPhase } from '@/service/projetos/types'
import { formatRelativeTime, getProjectStatusLabel } from '@/utils/projectFormatters'
import ProjectAttachmentDialog from './components/ProjectAttachmentDialog'
import ProjectDetailsDialogs from './components/ProjectDetailsDialogs'
import ProjectDetailsInfo from './components/ProjectDetailsInfo'
import ProjectDetailsSidebar from './components/ProjectDetailsSidebar'
import { desktopPageClass } from './constants'
import { useProjectDetails } from './useProjectDetails'

// volta para a lista de onde a pessoa veio (Minhas demandas, Meus projetos) ou para a vitrine
function BackToProjects() {
  const { state } = useLocation()
  const backTo = typeof state?.backTo === 'string' ? state.backTo : '/'
  const backLabel = typeof state?.backLabel === 'string' ? state.backLabel : 'Vitrine'
  return (
    <Link
      to={backTo}
      className="inline-flex items-center gap-2 font-sans text-sm text-slate-700 underline underline-offset-2 hover:text-sky-800"
    >
      <ArrowLeft aria-hidden="true" size={16} />
      {backLabel}
    </Link>
  )
}

export default function ProjectDetailsPage() {
  const { id } = useParams()
  const details = useProjectDetails(id)
  const { project } = details

  if (details.isLoading)
    return (
      <main className={desktopPageClass}>
        <p role="status" className="py-12 font-sans text-sm text-slate-600">
          Carregando projeto...
        </p>
      </main>
    )

  if (details.loadError || !project)
    return (
      <main className={desktopPageClass}>
        <BackToProjects />
        <div className="mt-8 rounded-md border border-slate-200 p-6">
          <p role="alert" className="font-sans text-sm text-red-700">
            {details.loadError ?? 'Projeto não encontrado.'}
          </p>
          <Button type="button" variant="outline" className="mt-4" onClick={details.retryLoad}>
            Tentar novamente
          </Button>
        </div>
      </main>
    )

  return (
    <main className={desktopPageClass}>
      <BackToProjects />

      <div className="mt-7 flex items-center gap-3 font-sans text-[11px] font-bold tracking-wide text-slate-700">
        <span>{getProjectStatusLabel(project, 'demand')}</span>
      </div>
      <h1 className="mt-3 text-4xl font-bold leading-tight">{project.title}</h1>
      <p className="mt-2 text-sm text-slate-600">
        {project.organization} · {project.partnerType} · atualizado{' '}
        {formatRelativeTime(project.updatedAt)}
      </p>
      {project.permissions.apply && (
        <Link
          to={`/projetos/${project.id}/candidatura`}
          className="mt-5 inline-block rounded-md bg-sky-800 px-4 py-2 font-sans text-sm font-medium text-white hover:bg-sky-900"
        >
          Candidatar equipe
        </Link>
      )}

      <div className="mt-7 grid grid-cols-[minmax(0,1.8fr)_minmax(340px,1fr)] items-start gap-6">
        <ProjectDetailsInfo
          project={project}
          isBusy={details.isBusy}
          busyAction={details.busyAction}
          onOpenUpload={() => details.closeAttachmentDialog(true)}
          onDownload={(attachment) => void details.downloadAttachment(attachment)}
          onRemove={(attachment) => void details.removeAttachment(attachment)}
        />
        <ProjectDetailsSidebar
          project={project}
          isLoggedIn={Boolean(localStorage.getItem(localStorageKeys.ACCESS_TOKEN))}
          isBusy={details.isBusy}
          onPhaseChange={(phase: ProjectPhase) => void details.changePhase(phase)}
          onEditLink={details.openLinkEditor}
          onEditTeam={details.openTeamEditor}
          onComplete={() => void details.finishProject()}
          onCancel={() => details.setCancelDialogOpen(true)}
        />
      </div>

      <ProjectAttachmentDialog
        open={details.attachmentDialogOpen}
        onOpenChange={details.closeAttachmentDialog}
        file={details.attachmentFile}
        onFileChange={details.setAttachmentFile}
        fileInputRef={details.fileInputRef}
        category={details.attachmentCategory}
        onCategoryChange={details.setAttachmentCategory}
        isSaving={details.busyAction === 'attachment'}
        onSubmit={details.uploadAttachment}
      />

      <ProjectDetailsDialogs
        project={project}
        busyAction={details.busyAction}
        editingLink={details.editingLink}
        setEditingLink={details.setEditingLink}
        linkValue={details.linkValue}
        setLinkValue={details.setLinkValue}
        onSaveLink={details.saveLink}
        teamDialogOpen={details.teamDialogOpen}
        setTeamDialogOpen={details.setTeamDialogOpen}
        teamDraft={details.teamDraft}
        onUpdateTeamEmail={details.updateTeamEmail}
        onUpdateTeamRole={details.updateTeamRole}
        onRemoveTeamMember={details.removeTeamMember}
        newMemberEmail={details.newMemberEmail}
        setNewMemberEmail={details.setNewMemberEmail}
        newMemberRole={details.newMemberRole}
        setNewMemberRole={details.setNewMemberRole}
        onAddTeamMember={details.addTeamMember}
        onSaveTeam={details.saveTeam}
        cancelDialogOpen={details.cancelDialogOpen}
        setCancelDialogOpen={details.setCancelDialogOpen}
        cancelReason={details.cancelReason}
        setCancelReason={details.setCancelReason}
        onCancelProject={details.cancelProject}
      />
    </main>
  )
}
