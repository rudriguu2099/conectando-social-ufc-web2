export type ProjectStatus =
  | 'IN_REVIEW'
  | 'REJECTED'
  | 'AVAILABLE'
  | 'AWAITING_APPROVAL'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELED'

export type ProjectPhase = 'REQUIREMENTS' | 'DESIGN' | 'DEVELOPMENT' | 'VALIDATION'
export type ProjectTab = 'available' | 'in-progress' | 'completed'

export type ProjectPerson = {
  id: string
  name: string
}

export type ProjectTeamMember = ProjectPerson & {
  email?: string
  teamRole: string
}

export type ProjectAttachmentCategory = 'REQUIREMENTS' | 'DESIGN' | 'CODE' | 'REPORT' | 'OTHER'

export type ProjectAttachment = {
  id: string
  fileName: string
  mimeType: string
  size: number
  category: ProjectAttachmentCategory
  createdAt: string
  uploadedBy: ProjectPerson
  canDelete: boolean
}

export type ProjectCard = {
  id: string
  title: string
  organization: string
  partnerType: string
  status: ProjectStatus
  phase: ProjectPhase | null
  semester: string | null
  createdAt: string
  updatedAt: string
}

export type MyProject = ProjectCard & {
  statusReason: string | null
  appliedAt: string | null
  professor: ProjectPerson | null
  myRole: string | null
}

export type MyDemand = ProjectCard & {
  statusReason: string | null
  professor: ProjectPerson | null
  teamSize: number
  /** Só demandas que nunca tiveram equipe: em análise, rejeitadas, disponíveis ou canceladas antes da candidatura. */
  canRemove: boolean
}

export type PendingApplication = ProjectCard & {
  discipline: string
  applicant: ProjectPerson | null
  appliedAt: string
  teamSize: number
}

export type ProjectPermissions = {
  review: boolean
  apply: boolean
  reviewApplication: boolean
  cancel: boolean
  edit: boolean
  editRepo: boolean
  complete: boolean
}

export type ProjectContact = {
  name: string
  email: string
  phone: string | null
} | null

export type ProjectApplication = {
  applicant: ProjectPerson | null
  appliedAt: string
  professor: ProjectPerson | null
  discipline: string
  semester: string
  team: ProjectTeamMember[]
} | null

export type Project = ProjectCard & {
  statusReason: string | null
  problem: string
  affected: string
  expectedOutcome: string
  currentSituation: string | null
  availability: string | null
  repoUrl: string | null
  figmaUrl: string | null
  professor: ProjectPerson | null
  discipline: string | null
  team: ProjectTeamMember[]
  attachments: ProjectAttachment[] | null
  contact: ProjectContact
  application: ProjectApplication
  permissions: ProjectPermissions
}

export type DemandPayload = {
  title: string
  problem: string
  affected: string
  currentSituation?: string
  expectedOutcome: string
  availability?: string
}

export type ApplicationMemberPayload = {
  email: string
  teamRole: string
}

export type ApplicationPayload = {
  teamRole: string
  members: ApplicationMemberPayload[]
  professorId: string
  discipline: string
  semester: string
}

export type ProjectReasonPayload = {
  reason?: string
}

export type ProjectUpdatePayload = {
  phase?: ProjectPhase
  figmaUrl?: string
  repoUrl?: string
}

export type ProjectTeamMemberPayload = {
  email: string
  teamRole: string
}

export type ReplaceProjectTeamPayload = {
  members: ProjectTeamMemberPayload[]
}

export type PendingProjects = {
  demands: ProjectCard[]
  applications: PendingApplication[]
}

// Mantem a nomenclatura antiga para codigo que ainda usa o tipo em minusculo.
export type projectStatus = ProjectStatus
