import type { Request, Response } from 'express'
import { HttpError } from '../../lib/http-error.ts'
import * as authService from './auth.service.ts'
import {
  parseForgotPassword,
  parseLogin,
  parseResetPassword,
  parseSignup,
} from './auth.validation.ts'
import { REFRESH_TTL_MS } from './tokens.ts'

const REFRESH_COOKIE = 'refreshToken'
const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  // https only when the site is served over https; on plain http the browser would drop the cookie
  secure: process.env.APP_URL?.startsWith('https://') ?? false,
  path: '/api/auth',
} as const

// refresh token goes in an httpOnly cookie, the rest in the body
function sendSession(res: Response, { refreshToken, ...body }: authService.Session, status = 200) {
  res.cookie(REFRESH_COOKIE, refreshToken, { ...cookieOptions, maxAge: REFRESH_TTL_MS })
  res.status(status).json(body)
}

export const clearRefreshCookie = (res: Response) => res.clearCookie(REFRESH_COOKIE, cookieOptions)

function readRefreshCookie(req: Request) {
  return req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${REFRESH_COOKIE}=([^;]+)`))?.[1]
}

export async function signup(req: Request, res: Response) {
  sendSession(res, await authService.signup(parseSignup(req.body ?? {})), 201)
}

export async function login(req: Request, res: Response) {
  const { email, password } = parseLogin(req.body ?? {})
  sendSession(res, await authService.login(email, password, req.ip ?? ''))
}

export async function refresh(req: Request, res: Response) {
  try {
    sendSession(res, await authService.refresh(readRefreshCookie(req)))
  } catch (e) {
    if (e instanceof HttpError) clearRefreshCookie(res)
    throw e
  }
}

export async function logout(req: Request, res: Response) {
  await authService.logout(readRefreshCookie(req))
  clearRefreshCookie(res)
  res.status(204).end()
}

export async function forgotPassword(req: Request, res: Response) {
  await authService.requestPasswordReset(parseForgotPassword(req.body ?? {}).email)
  res.status(204).end()
}

export async function resetPassword(req: Request, res: Response) {
  const { token, password } = parseResetPassword(req.body ?? {})
  await authService.resetPassword(token, password)
  res.status(204).end()
}
