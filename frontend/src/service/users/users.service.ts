import { httpClient } from '@/service/httpClient'
import type { ProfessorOption, StudentLookup, User } from './types'

const USERS_BASE_URL = '/users'

/** Busca os dados completos do usuário autenticado. */
export async function getCurrentUser(signal?: AbortSignal) {
  const { data } = await httpClient.get<User>(`${USERS_BASE_URL}/me`, { signal })
  return data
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
