// Needs the database: npm test (inside the backend container, or with DATABASE_URL + JWT_SECRET set)
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import type { Prisma, Role } from '@prisma/client'
import { app } from '../../index.ts'
import { prisma } from '../../lib/prisma.ts'
import { hashPassword } from '../auth/password.ts'
import { signAccessToken } from '../auth/tokens.ts'

const server = app.listen(0)
const base = `http://localhost:${(server.address() as AddressInfo).port}/api`
const run = Date.now()
const password = 'senha1234'

type TestUser = { id: string; email: string; token: string }
const users: Record<string, TestUser> = {}

async function createUser(key: string, role: Role, extra: Partial<Prisma.UserCreateInput> = {}) {
  const email = `${key}.${run}@usuarios.com`
  const user = await prisma.user.create({
    data: {
      name: `Teste ${key}`,
      email,
      role,
      passwordHash: await hashPassword(password),
      ...extra,
    },
  })
  users[key] = { id: user.id, email, token: await signAccessToken(user) }
}

before(async () => {
  await createUser('student', 'STUDENT', { course: 'Design Digital' })
  await createUser('partner', 'PARTNER', {
    organization: 'Vida Nova',
    partnerType: 'ONG',
    phone: '(85) 90000-0000',
    termsAcceptedAt: new Date(),
  })
  await createUser('busyPartner', 'PARTNER', {
    organization: 'Horta Viva',
    partnerType: 'Coletivo',
  })
  await createUser('professor', 'PROFESSOR')
})

after(async () => {
  const ids = Object.values(users).map((u) => u.id)
  await prisma.project.deleteMany({ where: { partnerId: { in: ids } } })
  await prisma.user.deleteMany({ where: { id: { in: ids } } })
  await prisma.$disconnect()
  server.close()
})

async function call(method: string, path: string, as?: string, body?: object) {
  const r = await fetch(base + path, {
    method,
    headers: {
      ...(body && { 'content-type': 'application/json' }),
      ...(as && { authorization: `Bearer ${users[as].token}` }),
    },
    body: body && JSON.stringify(body),
  })
  return { status: r.status, headers: r.headers, body: r.status === 204 ? null : await r.json() }
}
const patchMe = (as: string | undefined, body: object) => call('PATCH', '/users/me', as, body)
const deleteMe = (as: string | undefined, body?: object) => call('DELETE', '/users/me', as, body)

test('profile: each role edits its own fields, only what was sent', async () => {
  assert.equal((await patchMe(undefined, { name: 'X' })).status, 401)

  const bad: [string, object][] = [
    ['student', {}],
    ['student', { name: '  ' }],
    ['student', { course: 'Medicina' }],
    ['student', { organization: 'Vida Nova' }],
    ['student', { email: 'outro@teste.com' }],
    ['student', { role: 'PROFESSOR' }],
    ['partner', { partnerType: 'Banco' }],
    ['partner', { organization: '' }],
    ['partner', { course: 'Design Digital' }],
    ['professor', { phone: '123' }],
  ]
  for (const [as, body] of bad)
    assert.equal((await patchMe(as, body)).status, 400, `${as} ${JSON.stringify(body)}`)

  const student = await patchMe('student', {
    name: ' Ana Ribeiro ',
    course: 'Sistemas de Informação',
  })
  assert.equal(student.status, 200)
  assert.deepEqual(
    [student.body.name, student.body.course, student.body.email, student.body.role],
    ['Ana Ribeiro', 'Sistemas de Informação', users.student.email, 'STUDENT'],
  )
  assert.equal(student.body.passwordHash, undefined)

  const partner = await patchMe('partner', { organization: 'Vida Nova Ceará', phone: '' })
  assert.deepEqual(
    [partner.body.organization, partner.body.partnerType, partner.body.phone],
    ['Vida Nova Ceará', 'ONG', null],
  )
  assert.equal((await patchMe('professor', { name: 'Prof. Carla' })).body.name, 'Prof. Carla')
  assert.equal((await call('GET', '/users/me', 'partner')).body.organization, 'Vida Nova Ceará')
})

test('delete account: needs the password, and only without demands or projects', async () => {
  assert.equal((await deleteMe(undefined, { password })).status, 401)
  assert.equal((await deleteMe('student')).status, 400, 'no password')
  assert.equal((await deleteMe('student', { password: 'errada123' })).status, 403)

  // a demand keeps the partner's account
  const demand = await call('POST', '/projects', 'busyPartner', {
    title: 'Horta comunitária',
    problem: 'Sem controle de mudas.',
    affected: 'Moradores.',
    expectedOutcome: 'Um controle simples.',
  })
  assert.equal(demand.status, 201)
  assert.equal((await deleteMe('busyPartner', { password })).status, 409)
  assert.equal((await call('GET', '/users/me', 'busyPartner')).status, 200)

  const r = await deleteMe('student', { password })
  assert.equal(r.status, 204)
  assert.match(r.headers.get('set-cookie') ?? '', /refreshToken=;/, 'session cookie cleared')
  assert.equal(await prisma.user.count({ where: { id: users.student.id } }), 0)
  assert.equal((await call('GET', '/users/me', 'student')).status, 401)
  assert.equal((await deleteMe('student', { password })).status, 401, 'only once')
})
