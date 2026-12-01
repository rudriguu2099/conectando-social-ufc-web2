import { Link } from 'react-router-dom'
import type { ProjectCard as ProjectCardData } from '@/service/projetos/types'
import { formatRelativeTime, getProjectStatusLabel } from '@/utils/projectFormatters'

type ProjectCardProps = {
  project: ProjectCardData
  canApply?: boolean
}

export default function ProjectCard({ project, canApply = false }: ProjectCardProps) {
  const statusColor = project.status === 'AVAILABLE' ? 'text-sky-800' : 'text-slate-700'
  const updatedAt =
    project.status === 'COMPLETED' && project.semester
      ? `Concluído em ${project.semester}`
      : `Atualizado ${formatRelativeTime(project.updatedAt)}`

  return (
    <article className="border-t border-dotted border-slate-300 py-4">
      <p className={`font-sans text-[10px] font-bold tracking-wide ${statusColor}`}>
        {getProjectStatusLabel(project)}
      </p>
      <h2 className="mt-2 text-base font-bold leading-snug text-slate-950">
        <Link
          to={`/projetos/${project.id}`}
          className="text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-800"
        >
          {project.title}
        </Link>
      </h2>
      <p className="mt-2 text-sm text-slate-700">
        {project.organization} · {project.partnerType}
      </p>
      <p className="mt-1 font-sans text-xs text-slate-500">{updatedAt}</p>
      {canApply && project.status === 'AVAILABLE' && (
        <Link
          to={`/projetos/${project.id}/candidatura`}
          className="mt-4 inline-block rounded-md bg-sky-800 px-4 py-2 font-sans text-sm font-medium text-white hover:bg-sky-900"
        >
          Candidatar equipe
        </Link>
      )}
    </article>
  )
}
