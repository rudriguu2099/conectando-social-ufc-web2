import type { Request, Response } from 'express'
import { HttpError } from '../../lib/http-error.ts'
import { parseEmail } from '../../lib/validation.ts'
import { clearRefreshCookie } from '../auth/auth.controller.ts'
import * as usersService from './users.service.ts'
import { parsePasswordConfirmation, parseProfileUpdate } from './users.validation.ts'

function loggedUser(req: Request) {
  if (!req.user) throw new HttpError(401, 'Faça login para continuar.')
  return req.user
}

export async function me(req: Request, res: Response) {
  res.json(await usersService.getById(loggedUser(req).id))
}

export async function updateMe(req: Request, res: Response) {
  const { id, role } = loggedUser(req)
  res.json(await usersService.updateMe(id, parseProfileUpdate(req.body ?? {}, role)))
}

// the refresh tokens go with the account (cascade); the access token just expires
export async function deleteMe(req: Request, res: Response) {
  await usersService.deleteMe(loggedUser(req).id, parsePasswordConfirmation(req.body ?? {}))
  clearRefreshCookie(res)
  res.status(204).end()
}

export async function professors(_req: Request, res: Response) {
  res.json(await usersService.listProfessors())
}

export async function findStudent(req: Request, res: Response) {
  res.json(await usersService.findStudentByEmail(parseEmail(req.query.email)))
}
