import { ArrowLeft, X } from 'lucide-react'
import { Link } from 'react-router-dom'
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
import { CURSOS } from '@/features/criarConta/aluno/types'
import { TIPOS_PARCEIRO } from '@/features/criarConta/parceiro/types'
import { selectClass } from '@/features/projetos/project-details/constants'
import { useMinhaConta } from './useMinhaConta'

const roleLabels = { STUDENT: 'Aluno', PARTNER: 'Parceiro', PROFESSOR: 'Professor' } as const

// mantém o valor atual na lista mesmo que ele não esteja mais entre as opções
function withCurrent(options: readonly string[], current: string) {
  return current && !options.includes(current) ? [current, ...options] : options
}

export default function MinhaConta() {
  const account = useMinhaConta()
  const { user, form } = account

  return (
    <main className="mx-auto max-w-2xl px-8 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 font-sans text-sm text-slate-700 underline underline-offset-2 hover:text-sky-800"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Vitrine
      </Link>
      <h1 className="mt-6 text-4xl font-bold">Minha conta</h1>

      {account.loadError ? (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {account.loadError}
        </p>
      ) : !user || !form ? (
        <p role="status" className="mt-6 font-sans text-sm text-slate-600">
          Carregando seus dados...
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-slate-600">
            {roleLabels[user.role]} · {user.email}
          </p>

          <form onSubmit={account.saveProfile} className="mt-8 space-y-4">
            <div className="space-y-1">
              <Label htmlFor="account-name">Nome *</Label>
              <Input
                id="account-name"
                required
                maxLength={120}
                autoComplete="name"
                value={form.name}
                disabled={account.isSaving}
                onChange={(event) => account.updateField('name', event.target.value)}
              />
            </div>

            {user.role === 'STUDENT' && (
              <div className="space-y-1">
                <Label htmlFor="account-course">Curso *</Label>
                <select
                  id="account-course"
                  className={selectClass}
                  value={form.course}
                  disabled={account.isSaving}
                  onChange={(event) => account.updateField('course', event.target.value)}
                >
                  {withCurrent(CURSOS, form.course).map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {user.role === 'PARTNER' && (
              <>
                <div className="space-y-1">
                  <Label htmlFor="account-organization">Organização *</Label>
                  <Input
                    id="account-organization"
                    required
                    maxLength={200}
                    autoComplete="organization"
                    value={form.organization}
                    disabled={account.isSaving}
                    onChange={(event) => account.updateField('organization', event.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="account-partner-type">Tipo de parceiro *</Label>
                  <select
                    id="account-partner-type"
                    className={selectClass}
                    value={form.partnerType}
                    disabled={account.isSaving}
                    onChange={(event) => account.updateField('partnerType', event.target.value)}
                  >
                    {withCurrent(TIPOS_PARCEIRO, form.partnerType).map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="account-phone">Telefone ou WhatsApp</Label>
                  <Input
                    id="account-phone"
                    type="tel"
                    maxLength={200}
                    autoComplete="tel"
                    value={form.phone}
                    disabled={account.isSaving}
                    onChange={(event) => account.updateField('phone', event.target.value)}
                  />
                </div>
              </>
            )}

            <Button type="submit" disabled={account.isSaving}>
              {account.isSaving ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </form>

          <section
            aria-labelledby="delete-account"
            className="mt-12 border-t border-slate-200 pt-6"
          >
            <h2 id="delete-account" className="text-xl font-bold">
              Apagar conta
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Só dá para apagar uma conta que não está ligada a nenhuma demanda ou projeto, porque
              eles guardam o histórico.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 border-red-700 text-red-700 hover:bg-red-50 hover:text-red-800"
              onClick={() => account.changeDeleteOpen(true)}
            >
              Apagar minha conta
            </Button>
          </section>

          <Dialog open={account.deleteOpen} onOpenChange={account.changeDeleteOpen}>
            <DialogContent className="max-w-md">
              <DialogClose
                aria-label="Fechar"
                className="absolute right-4 top-4 p-1 text-slate-500 hover:text-slate-950"
              >
                <X aria-hidden="true" size={18} />
              </DialogClose>
              <DialogTitle className="pr-8 text-xl font-bold">Apagar sua conta?</DialogTitle>
              <DialogDescription className="mt-2 text-sm text-slate-600">
                Esta ação não pode ser desfeita. Confirme com a sua senha.
              </DialogDescription>
              <form onSubmit={account.deleteAccount} className="mt-5 space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="delete-password">Senha</Label>
                  <Input
                    id="delete-password"
                    type="password"
                    autoComplete="current-password"
                    value={account.password}
                    disabled={account.isDeleting}
                    onChange={(event) => account.setPassword(event.target.value)}
                  />
                </div>
                {account.deleteError && (
                  <p role="alert" className="text-sm text-red-700">
                    {account.deleteError}
                  </p>
                )}
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={account.isDeleting}
                    onClick={() => account.changeDeleteOpen(false)}
                  >
                    Voltar
                  </Button>
                  <Button
                    type="submit"
                    className="bg-red-700 text-white hover:bg-red-800"
                    disabled={account.isDeleting}
                  >
                    {account.isDeleting ? 'Apagando...' : 'Apagar conta'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </>
      )}
    </main>
  )
}
