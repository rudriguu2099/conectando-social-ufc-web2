import type { NextFunction, Request, Response } from 'express'

export class HttpError extends Error {
  status: number
  headers: Record<string, string>

  constructor(status: number, message: string, headers: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.headers = headers
  }
}

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  if (err instanceof HttpError)
    return res.status(err.status).set(err.headers).json({ error: err.message })
  // for malformed JSON, payload too large
  const { status, type, limit = 0 } = err as { status?: number; type?: string; limit?: number }
  // each parser has its own limit (JSON 100 KB, attachment 20 MB)
  if (type === 'entity.too.large') {
    const kb = limit / 1024
    const size = kb < 1024 ? `${Math.round(kb)} KB` : `${Math.round(kb / 1024)} MB`
    return res.status(413).json({ error: `A requisição passa do limite de ${size}.` })
  }
  if (status && status < 500) return res.status(status).json({ error: 'Requisição inválida.' })
  console.error(err)
  res.status(500).json({ error: 'Erro interno. Tente de novo.' })
}
