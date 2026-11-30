import { Info, Send, UserPlus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TEAM_ROLES, useFormCandidatura } from './useFormCandidatura'

const selectClass =
  'h-10 w-full rounded-md border border-input bg-white px-3 font-sans text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

function TeamPerson({
  name,
  role,
  children,
  isCurrent = false,
}: {
  name: string
  role: string
  children?: React.ReactNode
  isCurrent?: boolean
}) {
  const words = name.trim().split(/\s+/)
  const initials =
    `${words[0]?.[0] ?? ''}${words.length > 1 ? words[words.length - 1][0] : ''}`.toLocaleUpperCase(
      'pt-BR',
    )
  return (
    <li className="flex items-center gap-3">
      <Avatar className="bg-slate-950">
        <AvatarFallback className="bg-slate-950 font-sans text-white">{initials}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="break-words text-base">
          {name}
          {isCurrent ? ' (você)' : ''}
        </p>
        <p className="font-sans text-sm text-slate-500">{role}</p>
      </div>
      {children}
    </li>
  )
}

export default function FormCandidatura({ projectId }: { projectId: string }) {
  const {
    project,
    user,
    professors,
    members,
    form,
    memberEmail,
    setMemberEmail,
    memberRole,
    setMemberRole,
    isLoading,
    isAddingMember,
    isSubmitting,
    loadError,
    memberError,
    submitError,
    errors,
    updateField,
    addMember,
    removeMember,
    handleSubmit,
  } = useFormCandidatura(projectId)

  if (isLoading)
    return (
      <p role="status" className="py-6 text-sm text-slate-600">
        Carregando formulário...
      </p>
    )
  if (loadError)
    return (
      <p role="alert" className="py-6 text-sm text-red-700">
        {loadError}
      </p>
    )
  if (!project || !user) return null
  const disabled = isSubmitting || isAddingMember

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-6 space-y-5 rounded-md border border-slate-200 p-6"
    >
      <div className="border-b border-slate-200 pb-4">
        <p className="font-sans text-sm text-slate-500">Projeto</p>
        <h2 className="mt-1 text-lg font-bold">{project.title}</h2>
      </div>
      <section aria-labelledby="application-team-title" className="space-y-4">
        <h3 id="application-team-title" className="font-bold">
          Equipe
        </h3>
        <ul className="space-y-4">
          <TeamPerson name={user.name} isCurrent role={form.teamRole} />
          {members.map((member) => (
            <TeamPerson key={member.id} name={member.name} role={member.teamRole}>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={disabled}
                aria-label={`Remover ${member.name} da equipe`}
                onClick={() => removeMember(member.id)}
              >
                <X aria-hidden="true" className="size-4" />
              </Button>
            </TeamPerson>
          ))}
        </ul>
        <div className="space-y-1">
          <Label htmlFor="application-role">Sua função *</Label>
          <select
            id="application-role"
            className={selectClass}
            value={form.teamRole}
            disabled={disabled}
            onChange={(event) => updateField('teamRole', event.target.value)}
          >
            {TEAM_ROLES.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </select>
          {errors.teamRole && (
            <p role="alert" className="text-sm text-red-700">
              {errors.teamRole}
            </p>
          )}
        </div>
        <fieldset disabled={disabled || members.length >= 19} className="space-y-3">
          <legend className="mb-2 text-sm font-semibold">Adicionar colega</legend>
          <div className="space-y-1">
            <Label htmlFor="member-email">E-mail do colega</Label>
            <Input
              id="member-email"
              type="email"
              autoComplete="off"
              placeholder="colega@exemplo.com"
              value={memberEmail}
              onChange={(event) => setMemberEmail(event.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="member-role">Função do colega</Label>
            <select
              id="member-role"
              className={selectClass}
              value={memberRole}
              onChange={(event) => setMemberRole(event.target.value)}
            >
              {TEAM_ROLES.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </div>
          <Button type="button" variant="outline" onClick={() => void addMember()}>
            <UserPlus aria-hidden="true" />
            {isAddingMember ? 'Buscando...' : 'Adicionar membro'}
          </Button>
        </fieldset>
        {memberError && (
          <p role="alert" className="text-sm text-red-700">
            {memberError}
          </p>
        )}
      </section>
      <fieldset disabled={disabled} className="space-y-4 border-t border-slate-200 pt-5">
        <legend className="sr-only">Dados da candidatura</legend>
        <div className="space-y-1">
          <Label htmlFor="application-professor">Professor responsável *</Label>
          <select
            id="application-professor"
            className={selectClass}
            required
            value={form.professorId}
            aria-invalid={Boolean(errors.professorId)}
            onChange={(event) => updateField('professorId', event.target.value)}
          >
            <option value="">Selecione o professor</option>
            {professors.map((professor) => (
              <option key={professor.id} value={professor.id}>
                {professor.name}
              </option>
            ))}
          </select>
          {!professors.length && (
            <p className="text-sm text-slate-600">
              Nenhum professor está disponível. Aguarde o cadastro pela coordenação.
            </p>
          )}
          {errors.professorId && (
            <p role="alert" className="text-sm text-red-700">
              {errors.professorId}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="application-discipline">Disciplina *</Label>
          <Input
            id="application-discipline"
            required
            maxLength={200}
            value={form.discipline}
            aria-invalid={Boolean(errors.discipline)}
            onChange={(event) => updateField('discipline', event.target.value)}
          />
          {errors.discipline && (
            <p role="alert" className="text-sm text-red-700">
              {errors.discipline}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="application-semester">Semestre *</Label>
          <Input
            id="application-semester"
            required
            maxLength={6}
            placeholder="2026.2"
            value={form.semester}
            aria-invalid={Boolean(errors.semester)}
            onChange={(event) => updateField('semester', event.target.value)}
          />
          {errors.semester && (
            <p role="alert" className="text-sm text-red-700">
              {errors.semester}
            </p>
          )}
        </div>
      </fieldset>
      <div className="flex gap-3 bg-slate-100 p-3 font-sans text-sm text-slate-800">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>O professor indicado precisa aprovar a candidatura antes de o projeto começar.</p>
      </div>
      {submitError && (
        <p role="alert" className="text-sm text-red-700">
          {submitError}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" disabled={disabled} render={<Link to="/home" />}>
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={disabled || !professors.length}
          className="bg-sky-800 hover:bg-sky-900"
        >
          <Send aria-hidden="true" />
          {isSubmitting ? 'Enviando...' : 'Enviar candidatura'}
        </Button>
      </div>
    </form>
  )
}
