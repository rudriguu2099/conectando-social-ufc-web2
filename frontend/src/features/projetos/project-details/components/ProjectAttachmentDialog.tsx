import { FileText, X } from 'lucide-react'
import type { FormEvent, RefObject } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ProjectAttachmentCategory } from '@/service/projetos/types'
import { attachmentAccept, attachmentCategoryLabels, selectClass } from '../constants'

type ProjectAttachmentDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  file: File | null
  onFileChange: (file: File | null) => void
  fileInputRef: RefObject<HTMLInputElement | null>
  category: ProjectAttachmentCategory
  onCategoryChange: (category: ProjectAttachmentCategory) => void
  isSaving: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export default function ProjectAttachmentDialog({
  open,
  onOpenChange,
  file,
  onFileChange,
  fileInputRef,
  category,
  onCategoryChange,
  isSaving,
  onSubmit,
}: ProjectAttachmentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogClose
          aria-label="Fechar envio de anexo"
          className="absolute right-4 top-4 p-1 text-slate-500 hover:text-slate-950"
        >
          <X aria-hidden="true" size={18} />
        </DialogClose>
        <DialogTitle className="pr-8 text-xl font-bold">Anexar arquivo</DialogTitle>
        <DialogDescription className="sr-only">
          Escolha o arquivo e a categoria do anexo.
        </DialogDescription>
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project-attachment">Arquivo *</Label>
            <Input
              ref={fileInputRef}
              id="project-attachment"
              type="file"
              accept={attachmentAccept}
              className="sr-only"
              tabIndex={-1}
              aria-label="Escolher arquivo"
              disabled={isSaving}
              onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
            />
            <Button
              type="button"
              variant="outline"
              className="rounded-none border-slate-950 text-slate-950 hover:bg-slate-50"
              disabled={isSaving}
              onClick={() => fileInputRef.current?.click()}
            >
              <FileText aria-hidden="true" size={16} />
              Escolher arquivo
            </Button>
            {file && (
              <p className="break-all font-sans text-sm text-slate-700">
                {file.name} ·{' '}
                {(file.size / (1024 * 1024)).toLocaleString('pt-BR', {
                  maximumFractionDigits: 2,
                })}{' '}
                MB
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="attachment-category">Categoria *</Label>
            <select
              id="attachment-category"
              className={selectClass}
              value={category}
              disabled={isSaving}
              onChange={(event) =>
                onCategoryChange(event.target.value as ProjectAttachmentCategory)
              }
            >
              {Object.entries(attachmentCategoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <p className="font-sans text-xs text-slate-500">
            PDF, PNG, JPG, DOCX, XLSX ou ZIP, até 20 MB.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving || !file}>
              Anexar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
