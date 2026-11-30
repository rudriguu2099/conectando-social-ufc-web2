import type { UserRole } from '@/service/users/types'

export type AppNavigationLink = {
  path: string
  label: string
}

export const studentNavigationLinks = [
  { path: '/home', label: 'Vitrine' },
  { path: '/meus-projetos', label: 'Meus projetos' },
] satisfies AppNavigationLink[]

export const partnerNavigationLinks = [
  { path: '/home', label: 'Vitrine' },
  { path: '/minhas-demandas', label: 'Minhas demandas' },
] satisfies AppNavigationLink[]

export const professorNavigationLinks = [
  { path: '/home', label: 'Vitrine' },
  { path: '/meus-projetos', label: 'Meus projetos' },
  { path: '/pendencias', label: 'Pendências' },
] satisfies AppNavigationLink[]

const navigationLinksByRole: Record<UserRole, AppNavigationLink[]> = {
  STUDENT: studentNavigationLinks,
  PARTNER: partnerNavigationLinks,
  PROFESSOR: professorNavigationLinks,
}

export function getNavigationLinks(role: UserRole | null) {
  return role ? navigationLinksByRole[role] : studentNavigationLinks
}
