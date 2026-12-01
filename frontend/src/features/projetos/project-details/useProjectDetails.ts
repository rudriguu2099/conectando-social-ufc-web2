import axios from 'axios'
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { TEAM_ROLES } from '@/features/candidatura/useFormCandidatura'
import {
  addProjectAttachment,
  cancelDemand,
  completeProject,
  downloadProjectAttachment,
  getProject,
  removeProjectAttachment,
  replaceProjectTeam,
  updateProject,
} from '@/service/projetos/projects.service'
import type {
  Project,
  ProjectAttachment,
  ProjectAttachmentCategory,
  ProjectPhase,
} from '@/service/projetos/types'
import { type LinkKind, maxAttachmentSize, type TeamDraft } from './constants'
import { getErrorMessage, getProjectNoun, validateProjectLink } from './utils'

export function useProjectDetails(projectId: string | undefined) {
  const navigate = useNavigate()
  const [project, setProject] = useState<Project | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [editingLink, setEditingLink] = useState<LinkKind | null>(null)
  const [linkValue, setLinkValue] = useState('')
  const [teamDialogOpen, setTeamDialogOpen] = useState(false)
  const [teamDraft, setTeamDraft] = useState<TeamDraft[]>([])
  const [newMemberEmail, setNewMemberEmail] = useState('')
  const [newMemberRole, setNewMemberRole] = useState<string>(TEAM_ROLES[1])
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null)
  const [attachmentCategory, setAttachmentCategory] = useState<ProjectAttachmentCategory>('DESIGN')
  const [attachmentDialogOpen, setAttachmentDialogOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const nextTeamKey = useRef(0)
  const requestRef = useRef<AbortController | null>(null)

  const loadProject = useCallback(async () => {
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    if (!projectId) {
      const message = 'Projeto não encontrado.'
      setLoadError(message)
      setIsLoading(false)
      toast.error(message)
      return
    }
    setIsLoading(true)
    setLoadError(null)
    try {
      setProject(await getProject(projectId, controller.signal))
    } catch (error) {
      if (controller.signal.aborted) return
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        navigate('/login', { replace: true })
        return
      }
      const message = getErrorMessage(error, 'Não foi possível carregar o projeto.')
      setLoadError(message)
      toast.error(message)
    } finally {
      if (!controller.signal.aborted) setIsLoading(false)
    }
  }, [navigate, projectId])

  useEffect(() => {
    void loadProject()
    return () => requestRef.current?.abort()
  }, [loadProject])

  function retryLoad() {
    void loadProject()
  }

  function closeAttachmentDialog(open: boolean) {
    setAttachmentDialogOpen(open)
    if (!open) {
      setAttachmentFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function openLinkEditor(kind: LinkKind) {
    if (!project) return
    setEditingLink(kind)
    setLinkValue(kind === 'repo' ? (project.repoUrl ?? '') : (project.figmaUrl ?? ''))
  }

  async function saveLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!project || !editingLink) return
    const host = editingLink === 'repo' ? 'github.com' : 'figma.com'
    const validatedUrl = validateProjectLink(linkValue, host)
    if (!validatedUrl) {
      toast.error(`Informe um link HTTPS válido do ${host}.`)
      return
    }
    setBusyAction('link')
    try {
      const updated = await updateProject(
        project.id,
        editingLink === 'repo' ? { repoUrl: validatedUrl } : { figmaUrl: validatedUrl },
      )
      setProject(updated)
      setEditingLink(null)
      toast.success('Link atualizado.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível atualizar o link.'))
    } finally {
      setBusyAction(null)
    }
  }

  async function changePhase(phase: ProjectPhase) {
    if (!project || phase === project.phase) return
    setBusyAction('phase')
    try {
      setProject(await updateProject(project.id, { phase }))
      toast.success('Fase atualizada.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível atualizar a fase.'))
    } finally {
      setBusyAction(null)
    }
  }

  function openTeamEditor() {
    if (!project) return
    if (project.team.some((member) => !member.email)) {
      toast.error('Não foi possível carregar os e-mails da equipe para edição.')
      return
    }
    setTeamDraft(
      project.team.map((member) => ({
        key: member.id,
        email: member.email ?? '',
        teamRole: member.teamRole,
      })),
    )
    setNewMemberEmail('')
    setNewMemberRole(TEAM_ROLES[1])
    setTeamDialogOpen(true)
  }

  function updateTeamEmail(key: string, email: string) {
    setTeamDraft((current) =>
      current.map((member) => (member.key === key ? { ...member, email } : member)),
    )
  }

  function updateTeamRole(key: string, teamRole: string) {
    setTeamDraft((current) =>
      current.map((member) => (member.key === key ? { ...member, teamRole } : member)),
    )
  }

  function removeTeamMember(key: string) {
    setTeamDraft((current) => current.filter((member) => member.key !== key))
  }

  function addTeamMember() {
    const email = newMemberEmail.trim().toLowerCase()
    if (!z.email().safeParse(email).success) {
      toast.error('Informe um e-mail válido para adicionar o membro.')
      return
    }
    if (teamDraft.some((member) => member.email.toLowerCase() === email)) {
      toast.error('Esse e-mail já está na equipe.')
      return
    }
    if (teamDraft.length >= 20) {
      toast.error('A equipe pode ter até 20 pessoas.')
      return
    }
    setTeamDraft((current) => [
      ...current,
      { key: `new-${++nextTeamKey.current}`, email, teamRole: newMemberRole },
    ])
    setNewMemberEmail('')
  }

  async function saveTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!project) return
    const emails = teamDraft.map((member) => member.email.trim().toLowerCase())
    if (
      !teamDraft.length ||
      teamDraft.some(
        (member) =>
          !z.email().safeParse(member.email.trim()).success ||
          !member.teamRole.trim() ||
          member.teamRole.trim().length > 60,
      )
    ) {
      toast.error('Informe e-mails válidos e funções de até 60 caracteres para a equipe.')
      return
    }
    if (new Set(emails).size !== emails.length) {
      toast.error('Há e-mails repetidos na equipe.')
      return
    }
    setBusyAction('team')
    try {
      const updated = await replaceProjectTeam(project.id, {
        members: teamDraft.map(({ email, teamRole }) => ({ email: email.trim(), teamRole })),
      })
      setProject(updated)
      setTeamDialogOpen(false)
      toast.success('Equipe atualizada.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível atualizar a equipe.'))
    } finally {
      setBusyAction(null)
    }
  }

  async function uploadAttachment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!project) return
    if (!attachmentFile) {
      toast.error('Escolha um arquivo para anexar.')
      return
    }
    if (!/\.(pdf|png|jpe?g|docx|xlsx|zip)$/i.test(attachmentFile.name)) {
      toast.error('Formato não aceito. Use PDF, PNG, JPG, DOCX, XLSX ou ZIP.')
      return
    }
    if (attachmentFile.size === 0 || attachmentFile.size > maxAttachmentSize) {
      toast.error('O arquivo deve ter conteúdo e no máximo 20 MB.')
      return
    }
    setBusyAction('attachment')
    try {
      setProject(await addProjectAttachment(project.id, attachmentFile, attachmentCategory))
      setAttachmentDialogOpen(false)
      setAttachmentFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      toast.success('Arquivo anexado.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível anexar o arquivo.'))
    } finally {
      setBusyAction(null)
    }
  }

  async function downloadAttachment(attachment: ProjectAttachment) {
    if (!project) return
    setBusyAction(`download-${attachment.id}`)
    try {
      const blob = await downloadProjectAttachment(project.id, attachment.id)
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = attachment.fileName
      document.body.append(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível baixar o arquivo.'))
    } finally {
      setBusyAction(null)
    }
  }

  async function removeAttachment(attachment: ProjectAttachment) {
    if (!project || !window.confirm(`Remover o anexo "${attachment.fileName}"?`)) return
    setBusyAction(`remove-${attachment.id}`)
    try {
      setProject(await removeProjectAttachment(project.id, attachment.id))
      toast.success('Anexo removido.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível remover o anexo.'))
    } finally {
      setBusyAction(null)
    }
  }

  async function finishProject() {
    if (!project) return
    if (!project.repoUrl || !project.figmaUrl) {
      toast.error('Registre os links do repositório e do Figma antes de concluir.')
      return
    }
    setBusyAction('complete')
    try {
      setProject(await completeProject(project.id))
      toast.success('Projeto concluído.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível concluir o projeto.'))
    } finally {
      setBusyAction(null)
    }
  }

  async function cancelProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!project) return
    const noun = getProjectNoun(project)
    setBusyAction('cancel')
    try {
      setProject(
        await cancelDemand(project.id, cancelReason.trim() ? { reason: cancelReason.trim() } : {}),
      )
      setCancelDialogOpen(false)
      setCancelReason('')
      toast.success(noun === 'demanda' ? 'Demanda cancelada.' : 'Projeto cancelado.')
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          `Não foi possível cancelar ${noun === 'demanda' ? 'a demanda' : 'o projeto'}.`,
        ),
      )
    } finally {
      setBusyAction(null)
    }
  }

  return {
    project,
    isLoading,
    loadError,
    retryLoad,
    busyAction,
    isBusy: busyAction !== null,
    editingLink,
    setEditingLink,
    linkValue,
    setLinkValue,
    openLinkEditor,
    saveLink,
    changePhase,
    teamDialogOpen,
    setTeamDialogOpen,
    teamDraft,
    updateTeamEmail,
    updateTeamRole,
    removeTeamMember,
    newMemberEmail,
    setNewMemberEmail,
    newMemberRole,
    setNewMemberRole,
    openTeamEditor,
    addTeamMember,
    saveTeam,
    cancelDialogOpen,
    setCancelDialogOpen,
    cancelReason,
    setCancelReason,
    cancelProject,
    attachmentFile,
    setAttachmentFile,
    attachmentCategory,
    setAttachmentCategory,
    attachmentDialogOpen,
    closeAttachmentDialog,
    openAttachmentDialog: () => setAttachmentDialogOpen(true),
    fileInputRef,
    uploadAttachment,
    downloadAttachment,
    removeAttachment,
    finishProject,
  }
}
