import { Prisma, type User } from '@prisma/client'
import { HttpError } from '../../lib/http-error.ts'
import { prisma } from '../../lib/prisma.ts'
import { verifyPassword } from '../auth/password.ts'
import type { ProfileUpdate } from './users.validation.ts'

export type PublicUser = Omit<User, 'passwordHash'>

export function toPublicUser(user: User): PublicUser {
  const { passwordHash, ...rest } = user
  return rest
}

export async function getById(id: string) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) throw new HttpError(401, 'Faça login para continuar.')
  return toPublicUser(user)
}

export async function updateMe(id: string, data: ProfileUpdate) {
  await getById(id)
  return toPublicUser(await prisma.user.update({ where: { id }, data }))
}

const IN_USE =
  'Sua conta está ligada a demandas ou projetos e não pode ser apagada; eles guardam o histórico.'

// Only an account with no project behind it is deleted: demands, teams, applications, guided projects and
// attachments keep the history (RN08). The conditions go in the delete itself, so a link made a moment
// before also blocks it.
export async function deleteMe(id: string, password: string) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) throw new HttpError(401, 'Faça login para continuar.')
  if (!(await verifyPassword(password, user.passwordHash)))
    throw new HttpError(403, 'Senha incorreta.')
  const none = { none: {} }
  try {
    const { count } = await prisma.user.deleteMany({
      where: {
        id,
        demands: none,
        guidedProjects: none,
        applications: none,
        memberships: none,
        attachments: none,
      },
    })
    if (!count) throw new HttpError(409, IN_USE)
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003')
      throw new HttpError(409, IN_USE)
    throw err
  }
}

// options for the application form
export function listProfessors() {
  return prisma.user.findMany({
    where: { role: 'PROFESSOR' },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  })
}

// the application form shows the teammate's name as soon as the e-mail is added
export async function findStudentByEmail(email: string) {
  const student = await prisma.user.findFirst({
    where: { email, role: 'STUDENT' },
    select: { id: true, name: true, email: true },
  })
  if (!student) throw new HttpError(404, 'Não encontramos uma conta de aluno com este e-mail.')
  return student
}
