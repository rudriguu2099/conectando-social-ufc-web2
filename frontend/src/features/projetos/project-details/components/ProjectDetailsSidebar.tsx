import { Check, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { Project, ProjectPhase } from '@/service/projetos/types'
import { type LinkKind, phaseLabels, selectClass } from '../constants'
import { getInitials, getProjectNoun } from '../utils'

type ProjectDetailsSidebarProps = {
  project: Project
  isLoggedIn: boolean
  isBusy: boolean
  onPhaseChange: (phase: ProjectPhase) => void
  onEditLink: (kind: LinkKind) => void
  onEditTeam: () => void
  onComplete: () => void
  onCancel: () => void
}

export default function ProjectDetailsSidebar({
  project,
  isLoggedIn,
  isBusy,
  onPhaseChange,
  onEditLink,
  onEditTeam,
  onComplete,
  onCancel,
}: ProjectDetailsSidebarProps) {
  const isInProgress = project.status === 'IN_PROGRESS'
  const hasCompletionLinks = Boolean(project.repoUrl && project.figmaUrl)

  return (
    <aside className="space-y-6 rounded-md border border-slate-200 p-5">
      <section aria-label="Fase atual">
        <Label htmlFor="project-phase" className="font-bold">
          Fase atual
        </Label>
        {project.permissions.edit && isInProgress ? (
          <select
            id="project-phase"
            className={`${selectClass} mt-2`}
            value={project.phase ?? 'REQUIREMENTS'}
            disabled={isBusy}
            onChange={(event) => onPhaseChange(event.target.value as ProjectPhase)}
          >
            {Object.entries(phaseLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        ) : (
          <p className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm">
            {project.phase ? phaseLabels[project.phase] : 'Sem fase definida'}
          </p>
        )}
      </section>

      <section aria-label="Professor responsável">
        <h2 className="text-sm font-bold">Professor responsável</h2>
        <div className="mt-3 flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-950 font-sans text-sm text-white">
            {project.professor ? getInitials(project.professor.name) : '?'}
          </span>
          <div>
            <p className="text-sm">{project.professor?.name ?? 'Não definido'}</p>
            <p className="font-sans text-xs text-slate-500">
              {project.discipline ?? 'Disciplina não definida'}
              {project.semester ? ` · ${project.semester}` : ''}
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Equipe">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold">Equipe</h2>
          {project.permissions.edit && (
            <Button type="button" variant="ghost" size="sm" disabled={isBusy} onClick={onEditTeam}>
              <Pencil aria-hidden="true" size={14} />
              Editar
            </Button>
          )}
        </div>
        {project.team.length ? (
          <ul className="mt-3 space-y-3">
            {project.team.map((member) => (
              <li key={member.id} className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-950 font-sans text-sm text-white">
                  {getInitials(member.name)}
                </span>
                <div className="min-w-0">
                  <p className="break-words text-sm">{member.name}</p>
                  <p className="font-sans text-xs text-slate-500">{member.teamRole}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-600">Equipe ainda não definida.</p>
        )}
      </section>

      <section aria-label="Links do projeto" className="border-t border-slate-200 pt-5">
        <h2 className="text-sm font-bold">Links</h2>
        <div className="mt-3 space-y-4">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center bg-slate-950 text-white">
              <span className="font-sans text-xs font-medium">GH</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Repositório</p>
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all font-sans text-xs text-slate-600 underline"
                >
                  {project.repoUrl}
                </a>
              ) : (
                <p className="font-sans text-xs text-slate-500">Ainda não registrado</p>
              )}
            </div>
            {project.permissions.editRepo && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Editar link do repositório"
                disabled={isBusy}
                onClick={() => onEditLink('repo')}
              >
                <Pencil aria-hidden="true" size={16} />
              </Button>
            )}
          </div>
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center bg-slate-950 text-white">
              <span className="font-sans text-xs font-medium">FG</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Protótipo no Figma</p>
              {project.figmaUrl ? (
                <a
                  href={project.figmaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all font-sans text-xs text-slate-600 underline"
                >
                  {project.figmaUrl}
                </a>
              ) : (
                <p className="font-sans text-xs text-slate-500">Ainda não registrado</p>
              )}
            </div>
            {project.permissions.edit && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Editar link do Figma"
                disabled={isBusy}
                onClick={() => onEditLink('figma')}
              >
                <Pencil aria-hidden="true" size={16} />
              </Button>
            )}
          </div>
        </div>
        {isLoggedIn && isInProgress && !project.permissions.editRepo && (
          <p className="mt-4 font-sans text-xs text-slate-500">
            Só o professor responsável registra ou troca o link do repositório.
          </p>
        )}
      </section>

      {project.permissions.complete && (
        <section>
          <Button
            type="button"
            className="w-full bg-sky-800 text-white hover:bg-sky-900"
            disabled={isBusy || !hasCompletionLinks}
            onClick={onComplete}
          >
            <Check aria-hidden="true" size={17} />
            Concluir projeto
          </Button>
          <p className="mt-3 font-sans text-xs text-slate-500">
            {hasCompletionLinks
              ? 'Repositório e Figma registrados: a conclusão está liberada.'
              : 'Registre os links do repositório e do Figma para liberar a conclusão.'}
          </p>
        </section>
      )}

      {project.permissions.cancel && (
        <Button
          type="button"
          variant="link"
          className="h-auto w-full py-0 text-red-700 hover:text-red-800"
          disabled={isBusy}
          onClick={onCancel}
        >
          Cancelar {getProjectNoun(project)}
        </Button>
      )}
    </aside>
  )
}
