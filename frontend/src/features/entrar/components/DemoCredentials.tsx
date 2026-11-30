const demoAccounts = [
  { role: 'Parceiro', email: 'maria@vidanova.org' },
  { role: 'Aluno', email: 'ana.ribeiro@alu.ufc.br' },
  { role: 'Professor', email: 'carla@ufc.br' },
]

export default function DemoCredentials() {
  if (!import.meta.env.DEV) return null

  return (
    <aside
      aria-labelledby="demo-credentials-title"
      className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm"
    >
      <h3 id="demo-credentials-title" className="font-semibold text-slate-900">
        Contas para teste
      </h3>
      <ul className="mt-3 space-y-2">
        {demoAccounts.map(({ role, email }) => (
          <li key={email}>
            <span className="font-medium text-slate-700">{role}:</span>{' '}
            <code className="break-all text-slate-800">{email}</code>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-slate-700">
        Senha para todas: <code className="font-medium">senha1234</code>
      </p>
    </aside>
  )
}
