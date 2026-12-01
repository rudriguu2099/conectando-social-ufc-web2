import { Plus, Trash2, X } from 'lucide-react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { TEAM_ROLES } from '@/features/candidatura/useFormCandidatura'
import type { Project } from '@/service/projetos/types'
import { type LinkKind, selectClass, type TeamDraft } from '../constants'
import { getProjectNoun } from '../utils'

type ProjectDetailsDialogsProps = {
  project: Project
  busyAction: string | null
  editingLink: LinkKind | null
  setEditingLink: (kind: LinkKind | null) => void
  linkValue: string
  setLinkValue: (value: string) => void
  onSaveLink: (event: FormEvent<HTMLFormElement>) => void
  teamDialogOpen: boolean
  setTeamDialogOpen: (open: boolean) => void
  teamDraft: TeamDraft[]
  onUpdateTeamEmail: (key: string, email: string) => void
  onUpdateTeamRole: (key: string, role: string) => void
  onRemoveTeamMember: (key: string) => void
  newMemberEmail: string
  setNewMemberEmail: (email: string) => void
  newMemberRole: string
  setNewMemberRole: (role: string) => void
  onAddTeamMember: () => void
  onSaveTeam: (event: FormEvent<HTMLFormElement>) => void
  cancelDialogOpen: boolean
  setCancelDialogOpen: (open: boolean) => void
  cancelReason: string
  setCancelReason: (reason: string) => void
  onCancelProject: (event: FormEvent<HTMLFormElement>) => void
}

export default function ProjectDetailsDialogs({
  project,
  busyAction,
  editingLink,
  setEditingLink,
  linkValue,
  setLinkValue,
  onSaveLink,
  teamDialogOpen,
  setTeamDialogOpen,
  teamDraft,
  onUpdateTeamEmail,
  onUpdateTeamRole,
  onRemoveTeamMember,
  newMemberEmail,
  setNewMemberEmail,
  newMemberRole,
  setNewMemberRole,
  onAddTeamMember,
  onSaveTeam,
  cancelDialogOpen,
  setCancelDialogOpen,
  cancelReason,
  setCancelReason,
  onCancelProject,
}: ProjectDetailsDialogsProps) {
  return (
    <>
      <Dialog open={editingLink !== null} onOpenChange={(open) => !open && setEditingLink(null)}>
        <DialogContent>
          <DialogClose
            aria-label="Fechar edição do link"
            className="absolute right-4 top-4 p-1 text-slate-500 hover:text-slate-950"
          >
            <X aria-hidden="true" size={18} />
          </DialogClose>
          <DialogTitle className="pr-8 text-xl font-bold">
            Link do {editingLink === 'repo' ? 'repositório' : 'protótipo no Figma'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-slate-600">
            Informe um endereço HTTPS válido de{' '}
            {editingLink === 'repo' ? 'github.com' : 'figma.com'}.
          </DialogDescription>
          <form onSubmit={onSaveLink} className="mt-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="project-link">Link</Label>
              <Input
                id="project-link"
                type="url"
                required
                maxLength={200}
                placeholder={
                  editingLink === 'repo' ? 'https://github.com/...' : 'https://figma.com/...'
                }
                value={linkValue}
                disabled={busyAction === 'link'}
                onChange={(event) => setLinkValue(event.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={busyAction === 'link'}
                onClick={() => setEditingLink(null)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={busyAction === 'link'}>
                Salvar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={teamDialogOpen} onOpenChange={setTeamDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogClose
            aria-label="Fechar edição da equipe"
            className="absolute right-4 top-4 p-1 text-slate-500 hover:text-slate-950"
          >
            <X aria-hidden="true" size={18} />
          </DialogClose>
          <DialogTitle className="pr-8 text-xl font-bold">Editar equipe</DialogTitle>
          <DialogDescription className="mt-1 text-sm text-slate-600">
            Atualize as funções ou remova membros. Novos membros precisam ter conta de aluno.
          </DialogDescription>
          <form onSubmit={onSaveTeam} className="mt-5 space-y-5">
            <ul className="space-y-3">
              {teamDraft.map((member) => {
                const availableRoles = TEAM_ROLES.includes(
                  member.teamRole as (typeof TEAM_ROLES)[number],
                )
                  ? TEAM_ROLES
                  : [member.teamRole, ...TEAM_ROLES]
                return (
                  <li
                    key={member.key}
                    className="grid grid-cols-[minmax(0,1fr)_240px_auto] items-end gap-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor={`team-email-${member.key}`}>E-mail do membro</Label>
                      <Input
                        id={`team-email-${member.key}`}
                        type="email"
                        required
                        maxLength={254}
                        value={member.email}
                        disabled={busyAction === 'team'}
                        onChange={(event) => onUpdateTeamEmail(member.key, event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`team-role-${member.key}`}>Função</Label>
                      <select
                        id={`team-role-${member.key}`}
                        className={selectClass}
                        value={member.teamRole}
                        disabled={busyAction === 'team'}
                        onChange={(event) => onUpdateTeamRole(member.key, event.target.value)}
                      >
                        {availableRoles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-red-700"
                      disabled={busyAction === 'team'}
                      onClick={() => onRemoveTeamMember(member.key)}
                    >
                      <Trash2 aria-hidden="true" size={16} />
                      Remover
                    </Button>
                  </li>
                )
              })}
            </ul>
            <div className="grid grid-cols-[minmax(0,1fr)_240px_auto] items-end gap-4 border-t border-slate-200 pt-5">
              <div className="space-y-2">
                <Label htmlFor="new-team-email">Adicionar membro por e-mail</Label>
                <Input
                  id="new-team-email"
                  type="email"
                  placeholder="colega@exemplo.com"
                  value={newMemberEmail}
                  disabled={busyAction === 'team' || teamDraft.length >= 20}
                  onChange={(event) => setNewMemberEmail(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-team-role">Função</Label>
                <select
                  id="new-team-role"
                  className={selectClass}
                  value={newMemberRole}
                  disabled={busyAction === 'team' || teamDraft.length >= 20}
                  onChange={(event) => setNewMemberRole(event.target.value)}
                >
                  {TEAM_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={busyAction === 'team' || teamDraft.length >= 20}
                onClick={onAddTeamMember}
              >
                <Plus aria-hidden="true" size={16} />
                Adicionar
              </Button>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={busyAction === 'team'}
                onClick={() => setTeamDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={busyAction === 'team'}>
                Salvar equipe
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogTitle className="text-xl font-bold">
            Cancelar {getProjectNoun(project)}?
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-slate-600">
            {project.title}. Essa ação não poderá ser desfeita.
          </DialogDescription>
          <form onSubmit={onCancelProject} className="mt-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cancel-reason">Motivo (opcional)</Label>
              <Textarea
                id="cancel-reason"
                maxLength={500}
                value={cancelReason}
                disabled={busyAction === 'cancel'}
                onChange={(event) => setCancelReason(event.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={busyAction === 'cancel'}
                onClick={() => setCancelDialogOpen(false)}
              >
                Voltar
              </Button>
              <Button
                type="submit"
                className="bg-red-700 text-white hover:bg-red-800"
                disabled={busyAction === 'cancel'}
              >
                Cancelar {getProjectNoun(project)}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
