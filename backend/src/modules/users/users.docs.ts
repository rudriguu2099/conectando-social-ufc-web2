import { COURSES, PARTNER_TYPES } from './users.constants.ts'

export const usersDocs = {
  tags: [
    {
      name: 'Users',
      description: 'Usuário logado, o próprio perfil e opções do formulário de candidatura',
    },
  ],
  schemas: {
    User: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid', example: '019a8f2e-7c41-7b3e-9d2a-5f6e8c1b4a30' },
        name: { type: 'string', example: 'Ana Ribeiro' },
        email: { type: 'string', format: 'email', example: 'ana.ribeiro@alu.ufc.br' },
        role: { type: 'string', enum: ['STUDENT', 'PARTNER', 'PROFESSOR'] },
        course: { type: 'string', enum: COURSES, nullable: true },
        organization: { type: 'string', nullable: true },
        partnerType: { type: 'string', enum: PARTNER_TYPES, nullable: true },
        phone: { type: 'string', nullable: true },
        termsAcceptedAt: { type: 'string', format: 'date-time', nullable: true },
        createdAt: { type: 'string', format: 'date-time' },
      },
    },
  },
  paths: {
    '/api/users/me': {
      get: {
        tags: ['Users'],
        summary: 'Dados do usuário logado',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Usuário',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      patch: {
        tags: ['Users'],
        summary: 'Edita o próprio perfil',
        description:
          'Só muda o que for enviado. Todos mudam `name`; aluno também `course`; parceiro também `organization`, `partnerType` e `phone` (vazio apaga). E-mail e senha não mudam aqui: a senha muda pela recuperação.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', maxLength: 120 },
                  course: { type: 'string', enum: COURSES },
                  organization: { type: 'string', maxLength: 200 },
                  partnerType: { type: 'string', enum: PARTNER_TYPES },
                  phone: { type: 'string', maxLength: 200 },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Usuário atualizado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } },
          },
          400: {
            description: 'Campo vazio, fora da lista, de outro perfil ou nada para alterar',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Users'],
        summary: 'Apaga a própria conta',
        description:
          'Pede a senha. Só apaga a conta que não está ligada a nenhuma demanda, equipe, candidatura, projeto orientado ou anexo, porque eles guardam o histórico.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['password'],
                properties: { password: { type: 'string', format: 'password' } },
              },
            },
          },
        },
        responses: {
          204: { description: 'Conta apagada; a sessão acaba' },
          400: {
            description: 'Sem senha',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: {
            description: 'Senha incorreta',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          409: {
            description: 'Conta ligada a demandas ou projetos',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
    '/api/users/professors': {
      get: {
        tags: ['Users'],
        summary: 'Professores para indicar na candidatura',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Professores em ordem alfabética',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', format: 'uuid' },
                      name: { type: 'string', example: 'Prof. Carla Mendes' },
                    },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/api/users/students': {
      get: {
        tags: ['Users'],
        summary: 'Busca um colega pelo e-mail exato (só aluno)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'email',
            in: 'query',
            required: true,
            schema: { type: 'string', format: 'email' },
          },
        ],
        responses: {
          200: {
            description: 'Aluno encontrado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                  },
                },
              },
            },
          },
          400: {
            description: 'E-mail inválido',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: {
            description: 'Só aluno',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          404: {
            description: 'Nenhum aluno com este e-mail',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
        },
      },
    },
  },
}
