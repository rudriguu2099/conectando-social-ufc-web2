import axios from 'axios'
import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import type { ProfileUpdatePayload, User } from '@/service/users/types'
import { deleteCurrentUser, getCurrentUser, updateCurrentUser } from '@/service/users/users.service'

export type ProfileForm = {
  name: string
  course: string
  organization: string
  partnerType: string
  phone: string
}

function getErrorMessage(error: unknown, fallback: string) {
  return axios.isAxiosError<{ error?: string }>(error)
    ? (error.response?.data.error ?? fallback)
    : fallback
}

function toForm(user: User): ProfileForm {
  return {
    name: user.name,
    course: user.course ?? '',
    organization: user.organization ?? '',
    partnerType: user.partnerType ?? '',
    phone: user.phone ?? '',
  }
}

// cada papel só altera os próprios campos; a API recusa os outros
function toPayload(role: User['role'], form: ProfileForm): ProfileUpdatePayload {
  const name = form.name.trim()
  if (role === 'STUDENT') return { name, course: form.course }
  if (role === 'PARTNER')
    return {
      name,
      organization: form.organization.trim(),
      partnerType: form.partnerType,
      phone: form.phone.trim(),
    }
  return { name }
}

export function useMinhaConta() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [form, setForm] = useState<ProfileForm | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getCurrentUser(controller.signal)
      .then((loaded) => {
        setUser(loaded)
        setForm(toForm(loaded))
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          navigate('/login', { replace: true })
          return
        }
        setLoadError(getErrorMessage(error, 'Não foi possível carregar sua conta.'))
      })
    return () => controller.abort()
  }, [navigate])

  function updateField(field: keyof ProfileForm, value: string) {
    setForm((current) => (current ? { ...current, [field]: value } : current))
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user || !form) return
    if (form.name.trim().length < 3) {
      toast.error('Informe o nome com pelo menos 3 letras.')
      return
    }
    if (user.role === 'PARTNER' && form.organization.trim().length < 2) {
      toast.error('Informe a organização.')
      return
    }
    setIsSaving(true)
    try {
      const updated = await updateCurrentUser(toPayload(user.role, form))
      setUser(updated)
      setForm(toForm(updated))
      toast.success('Dados atualizados.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível salvar seus dados.'))
    } finally {
      setIsSaving(false)
    }
  }

  function changeDeleteOpen(open: boolean) {
    setDeleteOpen(open)
    if (!open) {
      setPassword('')
      setDeleteError(null)
    }
  }

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!password) {
      setDeleteError('Confirme com a sua senha.')
      return
    }
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteCurrentUser(password)
      toast.success('Conta apagada.')
      navigate('/', { replace: true })
    } catch (error) {
      setDeleteError(getErrorMessage(error, 'Não foi possível apagar a conta.'))
    } finally {
      setIsDeleting(false)
    }
  }

  return {
    user,
    form,
    loadError,
    isSaving,
    updateField,
    saveProfile,
    deleteOpen,
    changeDeleteOpen,
    password,
    setPassword,
    deleteError,
    isDeleting,
    deleteAccount,
  }
}
