import { httpClient } from '@/service/httpClient'
import type {
  ApplicationPayload,
  DemandPayload,
  MyDemand,
  MyProject,
  PendingProjects,
  Project,
  ProjectAttachmentCategory,
  ProjectCard,
  ProjectReasonPayload,
  ProjectTab,
  ProjectUpdatePayload,
  ReplaceProjectTeamPayload,
} from './types'

const PROJECTS_BASE_URL = '/projects'

/** Lista os projetos da aba informada na vitrine. */
export async function listProjects(tab: ProjectTab = 'available', signal?: AbortSignal) {
  const { data } = await httpClient.get<ProjectCard[]>(PROJECTS_BASE_URL, {
    params: { tab },
    signal,
  })
  return data
}

/** Busca todas as demandas do parceiro autenticado. */
export async function getMyDemands() {
  const { data } = await httpClient.get<MyDemand[]>(`${PROJECTS_BASE_URL}/mine`)
  return data
}

/** Busca as demandas e candidaturas pendentes do professor autenticado. */
export async function getPendingProjects() {
  const { data } = await httpClient.get<PendingProjects>(`${PROJECTS_BASE_URL}/pending`)
  return data
}

/** Busca os detalhes de um projeto pelo seu identificador. */
export async function getProject(id: string, signal?: AbortSignal) {
  const { data } = await httpClient.get<Project>(`${PROJECTS_BASE_URL}/${id}`, { signal })
  return data
}

/** Envia uma nova demanda de projeto. */
export async function createDemand(payload: DemandPayload) {
  const { data } = await httpClient.post<Project>(PROJECTS_BASE_URL, payload)
  return data
}

/** Apaga uma demanda que nunca teve equipe (em análise, rejeitada ou cancelada). */
export async function deleteDemand(id: string) {
  await httpClient.delete(`${PROJECTS_BASE_URL}/${id}`)
}

/** Aprova uma demanda que está em análise. */
export async function approveDemand(id: string) {
  const { data } = await httpClient.post<Project>(`${PROJECTS_BASE_URL}/${id}/approve`)
  return data
}

/** Rejeita uma demanda, com motivo opcional. */
export async function rejectDemand(id: string, payload: ProjectReasonPayload = {}) {
  const { data } = await httpClient.post<Project>(`${PROJECTS_BASE_URL}/${id}/reject`, payload)
  return data
}

/** Cancela uma demanda que ainda pode ser cancelada, com motivo opcional. */
export async function cancelDemand(id: string, payload: ProjectReasonPayload = {}) {
  const { data } = await httpClient.post<Project>(`${PROJECTS_BASE_URL}/${id}/cancel`, payload)
  return data
}

/** Envia uma candidatura de equipe para um projeto disponível. */
export async function applyToProject(id: string, payload: ApplicationPayload) {
  const { data } = await httpClient.post<Project>(`${PROJECTS_BASE_URL}/${id}/application`, payload)
  return data
}

/** Aprova a candidatura pendente de um projeto. */
export async function approveApplication(id: string) {
  const { data } = await httpClient.post<Project>(`${PROJECTS_BASE_URL}/${id}/application/approve`)
  return data
}

/** Rejeita a candidatura pendente e devolve o projeto à vitrine. */
export async function rejectApplication(id: string) {
  const { data } = await httpClient.post<Project>(`${PROJECTS_BASE_URL}/${id}/application/reject`)
  return data
}

/** Atualiza a fase e os links permitidos de um projeto em andamento. */
export async function updateProject(id: string, payload: ProjectUpdatePayload) {
  const { data } = await httpClient.patch<Project>(`${PROJECTS_BASE_URL}/${id}`, payload)
  return data
}

/** Substitui os membros da equipe de um projeto em andamento. */
export async function replaceProjectTeam(id: string, payload: ReplaceProjectTeamPayload) {
  const { data } = await httpClient.put<Project>(`${PROJECTS_BASE_URL}/${id}/team`, payload)
  return data
}

/** Conclui um projeto em andamento. */
export async function completeProject(id: string) {
  const { data } = await httpClient.post<Project>(`${PROJECTS_BASE_URL}/${id}/complete`)
  return data
}

/** Envia um anexo como corpo binário, com nome e categoria na query string. */
export async function addProjectAttachment(
  id: string,
  file: File,
  category: ProjectAttachmentCategory,
) {
  const { data } = await httpClient.post<Project>(`${PROJECTS_BASE_URL}/${id}/attachments`, file, {
    params: { fileName: file.name, category },
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
  })
  return data
}

/** Baixa um anexo como Blob para o navegador. */
export async function downloadProjectAttachment(id: string, attachmentId: string) {
  const { data } = await httpClient.get<Blob>(
    `${PROJECTS_BASE_URL}/${id}/attachments/${attachmentId}`,
    { responseType: 'blob' },
  )
  return data
}

/** Remove um anexo e retorna o projeto atualizado. */
export async function removeProjectAttachment(id: string, attachmentId: string) {
  const { data } = await httpClient.delete<Project>(
    `${PROJECTS_BASE_URL}/${id}/attachments/${attachmentId}`,
  )
  return data
}

export async function getMyProjects(signal?: AbortSignal) {
  const { data } = await httpClient.get<MyProject[]>(`${PROJECTS_BASE_URL}/mine`, { signal })
  return data
}
