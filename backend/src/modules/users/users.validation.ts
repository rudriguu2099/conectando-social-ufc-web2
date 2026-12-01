import type { Role } from '@prisma/client'
import { invalid, optionalText, requiredText } from '../../lib/validation.ts'
import { COURSES, PARTNER_TYPES } from './users.constants.ts'

type Body = Record<string, unknown>

const NAME_MAX = 120
const SHORT_MAX = 200

// the profile fields of each role; e-mail and password have their own flows
const FIELDS: Record<Role, string[]> = {
  STUDENT: ['name', 'course'],
  PARTNER: ['name', 'organization', 'partnerType', 'phone'],
  PROFESSOR: ['name'],
}

// only what was sent changes
export function parseProfileUpdate(b: Body, role: Role) {
  const other = Object.keys(b).find((key) => !FIELDS[role].includes(key))
  if (other) throw invalid(`O campo ${other} não pode ser alterado neste perfil.`)

  const data: {
    name?: string
    course?: string
    organization?: string
    partnerType?: string
    phone?: string | null
  } = {}
  if (b.name !== undefined) data.name = requiredText(b.name, 'Nome', NAME_MAX)
  if (b.course !== undefined) {
    if (!COURSES.includes(b.course as string)) throw invalid('Escolha um curso da lista.')
    data.course = b.course as string
  }
  if (b.organization !== undefined)
    data.organization = requiredText(b.organization, 'Organização', SHORT_MAX)
  if (b.partnerType !== undefined) {
    if (!PARTNER_TYPES.includes(b.partnerType as string))
      throw invalid('Escolha um tipo de parceiro da lista.')
    data.partnerType = b.partnerType as string
  }
  // an empty phone clears it
  if (b.phone !== undefined) data.phone = optionalText(b.phone, 'Telefone', SHORT_MAX)
  if (!Object.keys(data).length) throw invalid('Nada para alterar.')
  return data
}
export type ProfileUpdate = ReturnType<typeof parseProfileUpdate>

export function parsePasswordConfirmation(b: Body) {
  if (typeof b.password !== 'string' || !b.password)
    throw invalid('Confirme com a sua senha para apagar a conta.')
  return b.password
}
