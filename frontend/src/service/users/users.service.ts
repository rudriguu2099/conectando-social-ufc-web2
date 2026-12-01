import { localStorageKeys } from '@/app/config/localStorageKeys'
import { httpClient } from '@/service/httpClient'
import type { ProfessorOption, ProfileUpdatePayload, StudentLookup, User } from './types'

const USERS_BASE_URL = '/users'

/** Busca os dados completos do usuário autenticado. */
export async function getCurrentUser(signal?: AbortSignal) {
  const { data } = await httpClient.get<User>(`${USERS_BASE_URL}/me`, { signal })
  return data
}

/** Atualiza o perfil do usuário autenticado; só muda o que for enviado. */
export async function updateCurrentUser(payload: ProfileUpdatePayload) {
  const { data } = await httpClient.patch<User>(`${USERS_BASE_URL}/me`, payload)
  return data
}

/** Apaga a conta do usuário autenticado, confirmando com a senha. */
export async function deleteCurrentUser(password: string) {
  await httpClient.delete(`${USERS_BASE_URL}/me`, { data: { password }, withCredentials: true })
  localStorage.removeItem(localStorageKeys.ACCESS_TOKEN)
}

/** Lista os professores disponíveis para indicar em uma candidatura. */
export async function listProfessors() {
  const { data } = await httpClient.get<ProfessorOption[]>(`${USERS_BASE_URL}/professors`)
  return data
}

/** Busca um aluno pelo e-mail exato para adicioná-lo à equipe. */
export async function findStudentByEmail(email: string) {
  const { data } = await httpClient.get<StudentLookup>(`${USERS_BASE_URL}/students`, {
    params: { email },
  })
  return data
}
