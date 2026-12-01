import path from 'node:path'
import cors from 'cors'
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { errorHandler } from './lib/http-error.ts'
import { prisma } from './lib/prisma.ts'
import { openApiSpec } from './lib/swagger.ts'
import { authRoutes } from './modules/auth/auth.routes.ts'
import { projectsRoutes } from './modules/projects/projects.routes.ts'
import { usersRoutes } from './modules/users/users.routes.ts'

export const app = express()
app.use(express.json())

// number of proxies in front of the app (1 on Railway/Render or behind nginx/Caddy), so the login limiter
// sees the user's IP and not the proxy's. Never `true`: anyone could fake X-Forwarded-For.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY))

// only matters when the front runs on another origin (./dev.sh); in production both share one origin
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  }),
)

app.get('/api/health', async (req, res) => {
  await prisma.$queryRaw`SELECT 1`
  res.json({ ok: true })
})

app.use('/api/auth', authRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/projects', projectsRoutes)

// docs
if (process.env.NODE_ENV !== 'production') {
  app.get('/api/docs.json', (req, res) => res.json(openApiSpec))
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, { swaggerOptions: { persistAuthorization: true } }),
  )
}

// production: the built front is served from here, so pages and API share one origin and one port
const frontendDir = process.env.FRONTEND_DIR
if (frontendDir) {
  app.use(express.static(frontendDir, { index: false }))
  // every other page is the React app; the router decides what to show
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
    res.sendFile(path.resolve(frontendDir, 'index.html'))
  })
}

app.use(errorHandler)

const port = Number(process.env.PORT) || 3000
if (import.meta.main) app.listen(port, () => console.log(`backend on :${port}`))
