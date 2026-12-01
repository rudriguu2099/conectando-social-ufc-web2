import axios from 'axios'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { applyToProject, getProject } from '@/service/projetos/projects.service'
import type { Project } from '@/service/projetos/types'
import type { ProfessorOption, StudentLookup, User } from '@/service/users/types'
import { findStudentByEmail, getCurrentUser, listProfessors } from '@/service/users/users.service'

export const TEAM_ROLES = ['PO', 'Front-end', 'Back-end', 'UX/UI', 'QA'] as const

type TeamMember = StudentLookup & { teamRole: string }
const formSchema = z.object({
  teamRole: z.string().trim().min(1, 'Informe sua função na equipe.').max(60),
  professorId: z.string().min(1, 'Escolha o professor responsável.'),
  discipline: z.string().trim().min(1, 'Informe a disciplina.').max(200),
  semester: z.string().regex(/^20\d{2}\.[12]$/, 'Informe o semestre no formato 2026.2.'),
})

function getErrorMessage(error: unknown, fallback: string) {
  return axios.isAxiosError<{ error?: string }>(error)
    ? (error.response?.data.error ?? fallback)
    : fallback
}

export function useFormCandidatura(projectId: string) {
  const navigate = useNavigate()
  const [project, setProject] = useState<Project | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [professors, setProfessors] = useState<ProfessorOption[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [form, setForm] = useState({
    teamRole: 'PO',
    professorId: '',
    discipline: '',
    semester: '',
  })
  const [memberEmail, setMemberEmail] = useState('')
  const [memberRole, setMemberRole] = useState('Front-end')
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingMember, setIsAddingMember] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [memberError, setMemberError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const addingRef = useRef(false)
  const submittingRef = useRef(false)

  useEffect(() => {
    let active = true
    async function loadForm() {
      try {
        const currentUser = await getCurrentUser()
        if (!active) return
        if (currentUser.role !== 'STUDENT') {
          navigate('/', { replace: true })
          return
        }
        const [details, options] = await Promise.all([getProject(projectId), listProfessors()])
        if (!active) return
        if (details.status !== 'AVAILABLE' || !details.permissions.apply) {
          setLoadError('Este projeto não está disponível para candidatura.')
          return
        }
        setUser(currentUser)
        setProject(details)
        setProfessors(options)
      } catch (error) {
        if (!active) return
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          navigate('/login', { replace: true })
          return
        }
        setLoadError(
          getErrorMessage(error, 'Não foi possível carregar o formulário. Tente novamente.'),
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void loadForm()
    return () => {
      active = false
    }
  }, [navigate, projectId])

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setSubmitError(null)
  }

  function updateMemberEmail(value: string) {
    setMemberEmail(value)
    setMemberError(null)
  }

  async function addMember() {
    if (addingRef.current || submittingRef.current) return
    const email = memberEmail.trim().toLowerCase()
    setMemberError(null)
    if (!z.email().safeParse(email).success) {
      setMemberError('Informe um e-mail válido para adicionar o colega.')
      return
    }
    if (email === user?.email.toLowerCase()) {
      setMemberError('Você já faz parte da equipe. Informe o e-mail de um colega.')
      return
    }
    if (members.some((member) => member.email.toLowerCase() === email)) {
      setMemberError('Esse colega já foi adicionado à equipe.')
      return
    }
    if (members.length >= 19) {
      setMemberError('A equipe pode ter até 20 pessoas, incluindo você.')
      return
    }
    addingRef.current = true
    setIsAddingMember(true)
    try {
      const student = await findStudentByEmail(email)
      setMembers((current) => [...current, { ...student, teamRole: memberRole }])
      setMemberEmail('')
      setSubmitError(null)
    } catch (error) {
      setMemberError(getErrorMessage(error, 'Não foi possível buscar o colega. Tente novamente.'))
    } finally {
      addingRef.current = false
      setIsAddingMember(false)
    }
  }

  function removeMember(id: string) {
    if (addingRef.current || submittingRef.current) return
    setMembers((current) => current.filter((member) => member.id !== id))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current || addingRef.current || !project) return
    setSubmitError(null)
    if (memberEmail.trim()) {
      setMemberError('Adicione o colega à equipe ou limpe o e-mail antes de enviar.')
      return
    }
    const result = formSchema.safeParse(form)
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [issue.path.join('.'), issue.message]),
        ),
      )
      return
    }
    setErrors({})
    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await applyToProject(project.id, {
        ...result.data,
        members: members.map(({ email, teamRole }) => ({ email, teamRole })),
      })
      navigate('/meus-projetos', { replace: true, state: { applicationSubmitted: true } })
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, 'Não foi possível enviar a candidatura. Tente novamente.'),
      )
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return {
    project,
    user,
    professors,
    members,
    form,
    memberEmail,
    setMemberEmail: updateMemberEmail,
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
  }
}
