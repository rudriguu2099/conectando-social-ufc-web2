import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Prisma, type ProjectStatus } from '@prisma/client'
import { HttpError } from '../../lib/http-error.ts'
import { prisma } from '../../lib/prisma.ts'
import type { Viewer } from './projects.policy.ts'
import * as policy from './projects.policy.ts'
import {
  type ApplicationInput,
  type AttachmentInput,
  type AttachmentUpdate,
  type DemandInput,
  extensionOf,
  MAX_TEAM,
  type MemberInput,
  type ProjectUpdate,
  TABS,
  type Tab,
  UUID_RE,
} from './projects.validation.ts'

type LoggedUser = NonNullable<Viewer>

const person = { select: { id: true, name: true } }

// lists

const cardSelect = {
  id: true,
  title: true,
  status: true,
  phase: true,
  semester: true,
  createdAt: true,
  updatedAt: true,
  partner: { select: { organization: true, partnerType: true } },
} satisfies Prisma.ProjectSelect

function toCard({ partner, ...p }: Prisma.ProjectGetPayload<{ select: typeof cardSelect }>) {
  return {
    ...p,
    // filled by the application, which is not public before it is approved
    semester: p.status === 'AWAITING_APPROVAL' ? null : p.semester,
    organization: partner.organization,
    partnerType: partner.partnerType,
  }
}

export async function list(tab: Tab) {
  const projects = await prisma.project.findMany({
    where: { status: { in: [...TABS[tab]] }, deactivatedAt: null },
    select: cardSelect,
    orderBy: { updatedAt: 'desc' },
  })
  return projects.map(toCard)
}

// partner: own demands in any status. Student: projects they are in. Professor: projects they are responsible for
export function listMine(user: LoggedUser) {
  if (user.role === 'PARTNER') return listDemands(user)
  return listParticipations(user)
}

async function listDemands(user: LoggedUser) {
  const projects = await prisma.project.findMany({
    where: { partnerId: user.id, deactivatedAt: null },
    select: {
      ...cardSelect,
      statusReason: true,
      professor: person,
      _count: { select: { members: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })
  return projects.map(({ professor, _count, statusReason, ...p }) => {
    const hasTeam = p.status !== 'AWAITING_APPROVAL'
    return {
      ...toCard(p),
      statusReason,
      professor: hasTeam ? professor : null,
      teamSize: hasTeam ? _count.members : 0,
      canRemove: policy.isRemovable(p, _count.members),
    }
  })
}

async function listParticipations(user: LoggedUser) {
  const where: Prisma.ProjectWhereInput =
    user.role === 'STUDENT'
      ? { members: { some: { userId: user.id } }, deactivatedAt: null }
      : { professorId: user.id, status: { not: 'AWAITING_APPROVAL' }, deactivatedAt: null }
  const projects = await prisma.project.findMany({
    where,
    select: {
      ...cardSelect,
      statusReason: true,
      appliedAt: true,
      professor: person,
      members: { where: { userId: user.id }, select: { teamRole: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })
  return projects.map(({ professor, members, statusReason, appliedAt, ...p }) => ({
    ...toCard(p),
    semester: p.semester,
    statusReason,
    appliedAt,
    professor,
    myRole: members[0]?.teamRole ?? null,
  }))
}

// what waits for this professor: every demand in review + the applications that indicate them
export async function listPending(user: LoggedUser) {
  const [demands, applications] = await Promise.all([
    prisma.project.findMany({
      where: { status: 'IN_REVIEW', deactivatedAt: null },
      select: cardSelect,
      orderBy: { createdAt: 'asc' },
    }),
    prisma.project.findMany({
      where: { status: 'AWAITING_APPROVAL', professorId: user.id, deactivatedAt: null },
      select: {
        ...cardSelect,
        discipline: true,
        appliedAt: true,
        applicant: person,
        _count: { select: { members: true } },
      },
      orderBy: { appliedAt: 'asc' },
    }),
  ])
  return {
    demands: demands.map(toCard),
    applications: applications.map(({ discipline, appliedAt, applicant, _count, ...p }) => ({
      ...toCard(p),
      discipline,
      semester: p.semester,
      applicant,
      appliedAt,
      teamSize: _count.members,
    })),
  }
}

// project page

const detailInclude = {
  partner: {
    select: { organization: true, partnerType: true, name: true, email: true, phone: true },
  },
  professor: person,
  applicant: person,
  members: {
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { id: 'asc' },
  },
  attachments: {
    select: {
      id: true,
      fileName: true,
      mimeType: true,
      size: true,
      category: true,
      createdAt: true,
      uploadedBy: person,
    },
    orderBy: { createdAt: 'asc' },
  },
} satisfies Prisma.ProjectInclude

// hidden and deactivated projects answer 404, so nobody finds out they exist
async function findVisible(id: string, viewer: Viewer) {
  const project = UUID_RE.test(id)
    ? await prisma.project.findUnique({
        where: { id, deactivatedAt: null },
        include: detailInclude,
      })
    : null
  if (!project || !policy.canView(project, viewer))
    throw new HttpError(404, 'Projeto não encontrado.')
  return project
}

export async function getById(id: string, viewer: Viewer) {
  const p = await findVisible(id, viewer)
  const { partner } = p
  const contactVisible = policy.canSeeContact(p, viewer)
  const awaiting = p.status === 'AWAITING_APPROVAL'
  const editable = policy.permissionsFor(p, viewer).edit
  // the e-mail is what PUT /team takes, so only who edits the team sees it
  const team = p.members.map(({ user: { email, ...user }, teamRole }) => ({
    ...user,
    ...(editable && { email }),
    teamRole,
  }))
  const assignment = { professor: p.professor, discipline: p.discipline, semester: p.semester }

  return {
    id: p.id,
    title: p.title,
    organization: partner.organization,
    partnerType: partner.partnerType,
    status: p.status,
    statusReason: p.statusReason,
    phase: p.phase,
    problem: p.problem,
    affected: p.affected,
    expectedOutcome: p.expectedOutcome,
    repoUrl: p.repoUrl,
    figmaUrl: p.figmaUrl,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    ...(awaiting
      ? { professor: null, discipline: null, semester: null, team: [] }
      : { ...assignment, team }),
    application: policy.canSeeApplication(p, viewer)
      ? { applicant: p.applicant, appliedAt: p.appliedAt, ...assignment, team }
      : null,
    // null = not for this viewer (RN09); the last two are for who may talk to the partner
    contact: contactVisible
      ? { name: partner.name, email: partner.email, phone: partner.phone }
      : null,
    availability: contactVisible ? p.availability : null,
    currentSituation: contactVisible ? p.currentSituation : null,
    // null = not for this viewer (RN09)
    attachments: policy.canSeeAttachments(p, viewer)
      ? p.attachments.map((a) => ({ ...a, canDelete: canManageAttachment(p, a, viewer) }))
      : null,
    permissions: policy.permissionsFor(p, viewer),
  }
}

// demand

export async function createDemand(data: DemandInput, user: LoggedUser) {
  const { id } = await prisma.project.create({ data: { ...data, partnerId: user.id } })
  return getById(id, user)
}

// The check and the write are separate, so the write repeats the status (and professor) it was checked against:
// of two simultaneous requests only one changes the project, the other gets 409.
type Db = Prisma.TransactionClient
async function transition(
  db: Db,
  action: policy.Action,
  project: { id: string; status: ProjectStatus; professorId: string | null },
  data: Prisma.ProjectUncheckedUpdateManyInput & { status: ProjectStatus },
) {
  const { id, status, professorId } = project
  const { count } = await db.project.updateMany({
    where: { id, status, professorId, deactivatedAt: null },
    data,
  })
  if (!count) throw policy.conflict(action)
}

async function changeStatus(
  action: policy.Action,
  id: string,
  user: LoggedUser,
  data: Prisma.ProjectUncheckedUpdateManyInput & { status: ProjectStatus },
) {
  const project = await findVisible(id, user)
  policy.assertCan(action, project, user)
  await transition(prisma, action, project, data)
  return getById(id, user)
}

export const approveDemand = (id: string, user: LoggedUser) =>
  changeStatus('review', id, user, { status: 'AVAILABLE' })

export const rejectDemand = (id: string, reason: string | null, user: LoggedUser) =>
  changeStatus('review', id, user, { status: 'REJECTED', statusReason: reason })

export const cancelDemand = (id: string, reason: string | null, user: LoggedUser) =>
  changeStatus('cancel', id, user, { status: 'CANCELED', statusReason: reason, phase: null })

// Soft delete: the row stays with deactivatedAt, and every read skips it.
// The write repeats the conditions, so a demand that just got a team is not deactivated.
export async function deleteDemand(id: string, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('remove', project, user)
  const { count } = await prisma.project.updateMany({
    where: {
      id,
      partnerId: user.id,
      status: project.status,
      deactivatedAt: null,
      members: { none: {} },
    },
    data: { deactivatedAt: new Date() },
  })
  if (!count) throw policy.conflict('remove')
}

// application

async function resolveTeam(members: MemberInput[]) {
  const students = await prisma.user.findMany({
    where: { email: { in: members.map((m) => m.email) }, role: 'STUDENT' },
    select: { id: true, email: true },
  })
  const idByEmail = new Map(students.map((s) => [s.email, s.id]))
  const missing = members.filter((m) => !idByEmail.has(m.email)).map((m) => m.email)
  if (missing.length)
    throw new HttpError(400, `Não encontramos conta de aluno para: ${missing.join(', ')}.`)
  const team = members.map((m) => ({
    userId: idByEmail.get(m.email) as string,
    teamRole: m.teamRole,
  }))
  return team
}

export async function apply(id: string, input: ApplicationInput, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('apply', project, user)

  const teammates = await resolveTeam(input.members)
  if (teammates.some((m) => m.userId === user.id))
    throw new HttpError(400, 'Você já faz parte da equipe: informe só os colegas.')
  const professor = await prisma.user.findFirst({
    where: { id: input.professorId, role: 'PROFESSOR' },
  })
  if (!professor) throw new HttpError(400, 'Escolha o professor responsável.')

  await prisma.$transaction(async (db) => {
    await transition(db, 'apply', project, {
      status: 'AWAITING_APPROVAL',
      professorId: professor.id,
      discipline: input.discipline,
      semester: input.semester,
      applicantId: user.id,
      appliedAt: new Date(),
    })
    await db.projectMember.createMany({
      data: [{ userId: user.id, teamRole: input.teamRole }, ...teammates].map((m) => ({
        ...m,
        projectId: id,
      })),
    })
  })
  return getById(id, user)
}

export const approveApplication = (id: string, user: LoggedUser) =>
  changeStatus('reviewApplication', id, user, { status: 'IN_PROGRESS', phase: 'REQUIREMENTS' })

// back to available, with no trace of the team
export async function rejectApplication(id: string, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('reviewApplication', project, user)
  await prisma.$transaction(async (db) => {
    await transition(db, 'reviewApplication', project, {
      status: 'AVAILABLE',
      professorId: null,
      discipline: null,
      semester: null,
      applicantId: null,
      appliedAt: null,
    })
    await db.projectMember.deleteMany({ where: { projectId: id } })
  })
  return getById(id, user)
}

// progress (flow 6)

// every change to a project in progress repeats the status in the write, so it fails with 409 if it was just completed or canceled
async function touchInProgress(
  db: Db,
  id: string,
  data: Prisma.ProjectUpdateManyMutationInput = {},
) {
  const { count } = await db.project.updateMany({
    where: { id, status: 'IN_PROGRESS' },
    data: { ...data, updatedAt: new Date() },
  })
  if (!count) throw policy.conflict('edit')
}

export async function updateProject(id: string, data: ProjectUpdate, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan(data.repoUrl === undefined ? 'edit' : 'editRepo', project, user)
  await touchInProgress(prisma, id, data)
  return getById(id, user)
}

export async function replaceTeam(id: string, members: MemberInput[], user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('edit', project, user)
  const team = await resolveTeam(members)
  // a student leaving the team would lose access on the spot
  if (!policy.isResponsible(project, user) && !team.some((m) => m.userId === user.id))
    throw new HttpError(400, 'Você não pode sair da equipe; peça ao professor responsável.')
  await prisma.$transaction(async (db) => {
    await touchInProgress(db, id)
    await db.projectMember.deleteMany({ where: { projectId: id } })
    await db.projectMember.createMany({ data: team.map((m) => ({ ...m, projectId: id })) })
  })
  return getById(id, user)
}

// one member at a time (RF13); PUT /team replaces the whole team

// the same team the project page shows to this viewer
export async function listTeam(id: string, viewer: Viewer) {
  const project = await getById(id, viewer)
  return project.application?.team ?? project.team
}

function findMember(project: { members: { userId: string }[] }, userId: string) {
  const member = UUID_RE.test(userId) && project.members.find((m) => m.userId === userId)
  if (!member) throw new HttpError(404, 'Membro não encontrado na equipe.')
  return member
}

const isUniqueViolation = (err: unknown) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'

export async function addMember(id: string, input: MemberInput, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('edit', project, user)
  const [member] = await resolveTeam([input])
  if (project.members.some((m) => m.userId === member.userId))
    throw new HttpError(409, 'Este aluno já está na equipe.')
  if (project.members.length >= MAX_TEAM)
    throw new HttpError(409, `A equipe pode ter até ${MAX_TEAM} pessoas.`)
  try {
    await prisma.$transaction(async (db) => {
      await touchInProgress(db, id)
      await db.projectMember.create({ data: { ...member, projectId: id } })
    })
  } catch (err) {
    if (isUniqueViolation(err)) throw new HttpError(409, 'Este aluno já está na equipe.')
    throw err
  }
  return getById(id, user)
}

export async function updateMember(id: string, userId: string, teamRole: string, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('edit', project, user)
  findMember(project, userId)
  await prisma.$transaction(async (db) => {
    await touchInProgress(db, id)
    await db.projectMember.update({
      where: { projectId_userId: { projectId: id, userId } },
      data: { teamRole },
    })
  })
  return getById(id, user)
}

export async function removeMember(id: string, userId: string, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('edit', project, user)
  findMember(project, userId)
  // same rules as PUT /team: a student can't leave, and the team is never empty
  if (userId === user.id && !policy.isResponsible(project, user))
    throw new HttpError(400, 'Você não pode sair da equipe; peça ao professor responsável.')
  await prisma.$transaction(async (db) => {
    await touchInProgress(db, id)
    await db.projectMember.delete({ where: { projectId_userId: { projectId: id, userId } } })
    // counted after the delete, so two removals at once can't empty the team
    if (!(await db.projectMember.count({ where: { projectId: id } })))
      throw new HttpError(400, 'A equipe precisa de pelo menos um membro.')
  })
  return getById(id, user)
}

export async function completeProject(id: string, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('complete', project, user)
  if (!project.repoUrl || !project.figmaUrl)
    throw new HttpError(409, 'Registre os links do repositório e do Figma antes de concluir.')
  await transition(prisma, 'complete', project, { status: 'COMPLETED', phase: null })
  return getById(id, user)
}

// attachments (RF17)

const uploadDir = () => process.env.UPLOAD_DIR || 'uploads'
const filePath = (attachmentId: string) => path.join(uploadDir(), attachmentId)

function canManageAttachment(
  p: Parameters<typeof policy.permissionsFor>[0],
  a: { uploadedBy: { id: string } },
  viewer: Viewer,
) {
  if (!policy.permissionsFor(p, viewer).edit) return false
  return a.uploadedBy.id === viewer?.id || policy.isResponsible(p, viewer)
}

export async function addAttachment(id: string, input: AttachmentInput, user: LoggedUser) {
  const project = await findVisible(id, user)
  policy.assertCan('edit', project, user)
  const { content, ...data } = input
  // the file goes first and out of the transaction (5 s timeout, project row locked);
  // if the row fails, the file goes away, so there is never a row without a file
  const attachmentId = randomUUID()
  await mkdir(uploadDir(), { recursive: true })
  await writeFile(filePath(attachmentId), content)
  try {
    await prisma.$transaction(async (db) => {
      await touchInProgress(db, id)
      await db.attachment.create({
        data: {
          ...data,
          id: attachmentId,
          size: content.length,
          projectId: id,
          uploadedById: user.id,
        },
      })
    })
  } catch (err) {
    await rm(filePath(attachmentId), { force: true })
    throw err
  }
  return getById(id, user)
}

async function findAttachment(id: string, attachmentId: string, viewer: Viewer) {
  const project = await findVisible(id, viewer)
  const attachment = UUID_RE.test(attachmentId)
    ? project.attachments.find((a) => a.id === attachmentId)
    : undefined
  if (!policy.canSeeAttachments(project, viewer) || !attachment)
    throw new HttpError(404, 'Anexo não encontrado.')
  return { project, attachment }
}

export async function listAttachments(id: string, viewer: Viewer) {
  const { attachments } = await getById(id, viewer)
  if (!attachments) throw new HttpError(403, 'Você não tem permissão para ver os anexos.')
  return attachments
}

export async function updateAttachment(
  id: string,
  attachmentId: string,
  data: AttachmentUpdate,
  user: LoggedUser,
) {
  const { project, attachment } = await findAttachment(id, attachmentId, user)
  policy.assertCan('edit', project, user)
  if (!canManageAttachment(project, attachment, user))
    throw new HttpError(403, 'Só quem enviou ou o professor responsável altera o anexo.')
  // the file stays the same, so its extension (and mime type) can't change
  const extension = extensionOf(attachment.fileName)
  if (data.fileName !== undefined && extensionOf(data.fileName) !== extension)
    throw new HttpError(400, `Mantenha a extensão .${extension} no nome do arquivo.`)
  await prisma.$transaction(async (db) => {
    await touchInProgress(db, id)
    await db.attachment.update({ where: { id: attachmentId }, data })
  })
  return getById(id, user)
}

export async function getAttachmentFile(id: string, attachmentId: string, viewer: Viewer) {
  const { attachment } = await findAttachment(id, attachmentId, viewer)
  return { path: path.resolve(filePath(attachment.id)), fileName: attachment.fileName }
}

export async function removeAttachment(id: string, attachmentId: string, user: LoggedUser) {
  const { project, attachment } = await findAttachment(id, attachmentId, user)
  policy.assertCan('edit', project, user)
  if (!canManageAttachment(project, attachment, user))
    throw new HttpError(403, 'Só quem enviou ou o professor responsável remove o anexo.')
  await prisma.$transaction(async (db) => {
    await touchInProgress(db, id)
    await db.attachment.delete({ where: { id: attachmentId } })
  })
  await rm(filePath(attachment.id), { force: true })
  return getById(id, user)
}
