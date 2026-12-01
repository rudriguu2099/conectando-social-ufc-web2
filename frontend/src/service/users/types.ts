export type UserRole = 'STUDENT' | 'PARTNER' | 'PROFESSOR'

export type User = {
  id: string
  name: string
  email: string
  role: UserRole
  course: string | null
  organization: string | null
  partnerType: string | null
  phone: string | null
  termsAcceptedAt: string | null
  createdAt: string
}

export type ProfessorOption = {
  id: string
  name: string
}

export type StudentLookup = {
  id: string
  name: string
  email: string
}

/** Só os campos do perfil de cada papel; e-mail e senha têm fluxos próprios. */
export type ProfileUpdatePayload = Partial<
  Pick<User, 'name' | 'course' | 'organization' | 'partnerType' | 'phone'>
>
