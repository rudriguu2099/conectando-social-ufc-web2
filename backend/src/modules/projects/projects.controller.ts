import type { Request, Response } from 'express'
import { HttpError } from '../../lib/http-error.ts'
import * as projectsService from './projects.service.ts'
import {
  parseApplication,
  parseAttachment,
  parseAttachmentUpdate,
  parseDemand,
  parseMember,
  parseProjectUpdate,
  parseReason,
  parseTab,
  parseTeam,
  parseTeamRole,
} from './projects.validation.ts'

type IdRequest = Request<{ id: string }>
type MemberRequest = Request<{ id: string; userId: string }>
type AttachmentRequest = Request<{ id: string; attachmentId: string }>

function loggedUser(req: { user?: Request['user'] }) {
  if (!req.user) throw new HttpError(401, 'Faça login para continuar.')
  return req.user
}

export async function list(req: Request, res: Response) {
  res.json(await projectsService.list(parseTab(req.query.tab)))
}

export async function mine(req: Request, res: Response) {
  res.json(await projectsService.listMine(loggedUser(req)))
}

export async function pending(req: Request, res: Response) {
  res.json(await projectsService.listPending(loggedUser(req)))
}

export async function getById(req: IdRequest, res: Response) {
  res.json(await projectsService.getById(req.params.id, req.user))
}

export async function create(req: Request, res: Response) {
  const demand = parseDemand(req.body ?? {})
  res.status(201).json(await projectsService.createDemand(demand, loggedUser(req)))
}

export async function approve(req: IdRequest, res: Response) {
  res.json(await projectsService.approveDemand(req.params.id, loggedUser(req)))
}

export async function reject(req: IdRequest, res: Response) {
  const reason = parseReason(req.body ?? {})
  res.json(await projectsService.rejectDemand(req.params.id, reason, loggedUser(req)))
}

export async function cancel(req: IdRequest, res: Response) {
  const reason = parseReason(req.body ?? {})
  res.json(await projectsService.cancelDemand(req.params.id, reason, loggedUser(req)))
}

export async function remove(req: IdRequest, res: Response) {
  await projectsService.deleteDemand(req.params.id, loggedUser(req))
  res.status(204).end()
}

export async function apply(req: IdRequest, res: Response) {
  const application = parseApplication(req.body ?? {})
  res.status(201).json(await projectsService.apply(req.params.id, application, loggedUser(req)))
}

export async function approveApplication(req: IdRequest, res: Response) {
  res.json(await projectsService.approveApplication(req.params.id, loggedUser(req)))
}

export async function rejectApplication(req: IdRequest, res: Response) {
  res.json(await projectsService.rejectApplication(req.params.id, loggedUser(req)))
}

export async function update(req: IdRequest, res: Response) {
  const data = parseProjectUpdate(req.body ?? {})
  res.json(await projectsService.updateProject(req.params.id, data, loggedUser(req)))
}

export async function replaceTeam(req: IdRequest, res: Response) {
  const members = parseTeam(req.body ?? {})
  res.json(await projectsService.replaceTeam(req.params.id, members, loggedUser(req)))
}

export async function team(req: IdRequest, res: Response) {
  res.json(await projectsService.listTeam(req.params.id, req.user))
}

export async function addMember(req: IdRequest, res: Response) {
  const member = parseMember(req.body ?? {})
  res.status(201).json(await projectsService.addMember(req.params.id, member, loggedUser(req)))
}

export async function updateMember(req: MemberRequest, res: Response) {
  const { id, userId } = req.params
  const teamRole = parseTeamRole(req.body ?? {})
  res.json(await projectsService.updateMember(id, userId, teamRole, loggedUser(req)))
}

export async function removeMember(req: MemberRequest, res: Response) {
  const { id, userId } = req.params
  res.json(await projectsService.removeMember(id, userId, loggedUser(req)))
}

export async function complete(req: IdRequest, res: Response) {
  res.json(await projectsService.completeProject(req.params.id, loggedUser(req)))
}

export async function addAttachment(req: IdRequest, res: Response) {
  const attachment = parseAttachment(req.query, req.body)
  res
    .status(201)
    .json(await projectsService.addAttachment(req.params.id, attachment, loggedUser(req)))
}

export async function attachments(req: IdRequest, res: Response) {
  res.json(await projectsService.listAttachments(req.params.id, loggedUser(req)))
}

export async function updateAttachment(req: AttachmentRequest, res: Response) {
  const { id, attachmentId } = req.params
  const data = parseAttachmentUpdate(req.body ?? {})
  res.json(await projectsService.updateAttachment(id, attachmentId, data, loggedUser(req)))
}

export async function downloadAttachment(req: AttachmentRequest, res: Response) {
  const { id, attachmentId } = req.params
  const file = await projectsService.getAttachmentFile(id, attachmentId, loggedUser(req))
  res.download(file.path, file.fileName)
}

export async function removeAttachment(req: AttachmentRequest, res: Response) {
  const { id, attachmentId } = req.params
  res.json(await projectsService.removeAttachment(id, attachmentId, loggedUser(req)))
}
