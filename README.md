# Sittax Desk

Painel web para abertura de chamados no Azure Boards, substituindo o formulário nativo do n8n. O frontend autentica usuários em `admin_users` (PostgreSQL) e envia o **JSON Patch** no mesmo formato do workflow existente.

## Stack

- Next.js 16 + TypeScript
- NextAuth (JWT com refresh de access token)
- PostgreSQL (`pg`)
- DaisyUI 5 + Tailwind CSS 4
- TipTap (editor rich text com colar imagem em base64)

## Configuração

1. Copie `.env.example` para `.env.local` e preencha:

```env
DB_HOST=10.0.0.88
DB_PORT=5432
DB_NAME=sittax
DB_USER=sittax
DB_PASSWORD=sua_senha

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=string-aleatoria-com-pelo-menos-32-caracteres

N8N_WEBHOOK_URL=https://n8n.sittax.com.br/webhook/demandas-sittax
```

2. Instale dependências e rode:

```bash
npm install
npm run dev
```

3. Acesse `http://localhost:3000` — login com usuário ativo em `admin_users`.

## Fluxo

1. Login via credenciais (`email` + `password` bcrypt `$2a$`).
2. Formulário monta o payload e chama `POST /api/tickets`.
3. A API envia o JSON do formulário ao webhook configurado (você monta o Patch no n8n).
4. A resposta do Azure/n8n é exibida (ID do work item, link quando disponível).

## Ajustes

- Opções de departamento, unidade, ferramentas e impacto: `lib/constants/form-options.ts`
- Corpo do webhook: `lib/tickets/build-webhook-payload.ts` e tipo `TicketWebhookPayload`
