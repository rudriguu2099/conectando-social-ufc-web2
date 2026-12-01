import axios from 'axios'
import type { Project } from '@/service/projetos/types'

export function getErrorMessage(error: unknown, fallback: string) {
  return axios.isAxiosError<{ error?: string }>(error)
    ? (error.response?.data.error ?? fallback)
    : fallback
}

export function validateProjectLink(value: string, host: string) {
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    return null
  }
  if (
    url.protocol !== 'https:' ||
    ![host, `www.${host}`].includes(url.hostname.toLowerCase()) ||
    url.href.length > 200
  )
    return null
  return url.href
}

export function getInitials(name: string) {
  const words = name.trim().split(/\s+/)
  return `${words[0]?.[0] ?? ''}${words.length > 1 ? words[words.length - 1][0] : ''}`.toLocaleUpperCase(
    'pt-BR',
  )
}

/** Antes de ter equipe o registro ainda é uma demanda; depois, um projeto. */
export function getProjectNoun(project: Pick<Project, 'status'>) {
  return project.status === 'IN_REVIEW' || project.status === 'AVAILABLE' ? 'demanda' : 'projeto'
}
