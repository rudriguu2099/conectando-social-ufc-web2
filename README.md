# conectando-social-ufc-web2-

## Pra rodar:

```sh
cp backend/.env.example backend/.env   # só na primeira vez; troque o JWT_SECRET
docker compose up --build
```

Ou, com o front rodando fora do Docker: `./dev.sh`

- Frontend (React + Vite): http://localhost:5173
- Backend (Express + Prisma): http://localhost:3000/api/health
- Swagger (fora de produção): http://localhost:3000/api/docs
- Mailpit (e-mails enviados, como o de recuperar senha): http://localhost:8025
- Postgres: localhost:5432 (app/app)

Nova migration depois de alterar `backend/prisma/schema.prisma`:

```sh
docker compose exec backend npx prisma migrate dev --name <nome>
```
Depois de mudar dependências (`package.json`), suba com `-V` pra recriar o `node_modules` do container:

```sh
docker compose up --build -V
```

## Contas e testes

Professores não se cadastram; a conta vem do seed:

```sh
docker compose exec backend npm run seed                                # Prof. Carla Mendes (carla@ufc.br / senha1234), só dev
docker compose exec backend npm run seed -- "Nome" email@ufc.br senha   # professor real
docker compose exec backend npm run seed:demo                           # parceiros, alunos e projetos de exemplo, só dev (senha de todos: senha1234)
docker compose exec backend npm test
```

Contas do `seed:demo`: `maria@vidanova.org` (parceiro), `ana.ribeiro@alu.ufc.br` (aluno) e `carla@ufc.br` (professor). A senha só é definida quando a conta é criada; contas que já existem não mudam. Com `DEMO_PASSWORD` definida, ela substitui a `senha1234`.

## Hospedagem

O `Dockerfile` da raiz gera uma imagem só: compila o front e o backend o serve junto com a API, na mesma porta e no mesmo endereço. Ela sobe em qualquer serviço que rode Docker (Railway, Render, Fly.io ou um servidor próprio) com um Postgres ao lado.

Variáveis obrigatórias:

- `DATABASE_URL`: o Postgres
- `JWT_SECRET`: valor aleatório de 32+ caracteres (`openssl rand -hex 32`); o exemplo do `.env.example` é recusado em produção
- `APP_URL`: endereço público do site, usado no link de recuperação de senha; com `https://` o cookie de sessão fica restrito a HTTPS

Opcionais:

- `TRUST_PROXY=1` quando há um proxy na frente (a plataforma, nginx ou Caddy), para o limite de login ver o IP do usuário. Nunca `true`.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`: e-mail de recuperação de senha. Sem `SMTP_HOST` o e-mail só aparece no log.
- `BREVO_API_KEY` e `MAIL_FROM`: e-mail pela API do Brevo (HTTPS), para quando a hospedagem bloqueia SMTP. O `MAIL_FROM` precisa ser um remetente confirmado no Brevo. Com a chave definida, o SMTP é ignorado.
- `PORT`: porta em que o app escuta (padrão 3000; as plataformas costumam definir sozinhas)

Os anexos ficam em `/app/uploads`: monte um volume persistente nesse caminho, senão eles somem a cada deploy.

No Railway (o `railway.json` já define o Dockerfile e o healthcheck):

1. New Project → Deploy from GitHub repo → este repositório, na branch que vai para a apresentação
2. No mesmo projeto: New → Database → PostgreSQL
3. No serviço do app, em Variables: `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `JWT_SECRET` e `TRUST_PROXY=1`
4. E-mail: abaixo do plano Pro o Railway bloqueia SMTP, então use o Brevo (grátis, 300 e-mails por dia): crie a conta, confirme o remetente em Senders, gere uma chave em SMTP & API → API Keys e defina `BREVO_API_KEY` e `MAIL_FROM="Conectando Social <remetente@confirmado>"`
5. Em Settings → Networking → Generate Domain, e depois `APP_URL=https://<domínio gerado>` nas Variables
6. Botão direito no serviço → Attach Volume, montado em `/app/uploads`
7. Criar os professores: `railway ssh` no serviço e `npm run seed -- "Nome do professor" email@ufc.br senha`

Num servidor com Docker:

```sh
cp .env.prod.example .env.prod   # preencha
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
docker compose -f docker-compose.prod.yml exec app npm run seed -- "Nome do professor" email@ufc.br senha
```

Em produção o `seed` exige nome, e-mail e senha. O `seed:demo` (contas e projetos de exemplo) só roda com `DEMO_PASSWORD`, porque a `senha1234` está neste README, que é público: defina a variável no serviço e rode `npm run seed:demo` dentro dele (no Railway, `railway ssh -s app -- npm run seed:demo`).

## Lint e formatação (Biome)

Rode uma vez na raiz do repositório para instalar o Biome e o hook de pre-commit:

```sh
npm install
```

A partir daí todo commit passa pelo Biome nos arquivos staged: formatação e imports são corrigidos automaticamente e erros de lint bloqueiam o commit.

- `npm run check`: verifica tudo (lint + formatação + imports)
- `npm run check:fix`: verifica e corrige o que for possível
- `npm run lint` / `npm run format`: só lint / só formatação
