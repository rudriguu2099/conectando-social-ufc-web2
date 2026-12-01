import { Link } from 'react-router-dom'
import type { MyProject } from '@/service/projetos/types'
import { formatRelativeTime, getProjectStatusLabel } from '@/utils/projectFormatters'

export default function MyProjectCard({ project }: { project: MyProject }) {
  return (
    <article className="border-t border-dotted border-slate-300 py-4">
      <p className="font-sans text-[10px] font-bold tracking-wide text-slate-700">
        {project.status === 'IN_PROGRESS' && 'EM ANDAMENTO · '}
        {getProjectStatusLabel(project)}
      </p>
      <h2 className="mt-2 text-base font-bold leading-snug text-slate-950">
        <Link
          to={`/projetos/${project.id}`}
          state={{ backTo: '/meus-projetos', backLabel: 'Meus projetos' }}
          className="text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-800"
        >
          {project.title}
        </Link>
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
  )
}
