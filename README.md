# OS-PRO

Sistema de gestão para assistências técnicas: ordens de serviço, orçamentos,
clientes, equipamentos, financeiro, equipe com papéis (admin, atendente,
técnico) e painel da plataforma para planos e assinaturas.

- **Frontend:** React + Vite + Tailwind, hospedado na Vercel.
- **Backend:** Firebase (Authentication + Firestore). As regras em
  `firestore.rules` são a fronteira de segurança: isolamento por empresa,
  papéis, limites de plano e validação de esquema.
- **API serverless:** `api/` (Vercel Functions) com Firebase Admin, usada
  para operações destrutivas (exclusão de empresa) e health check.
- **Cobrança:** manual pelo painel da plataforma. Pagamento real
  (Pix/cartão) é etapa futura; nada no código confirma pagamento por provedor.

## Rodando localmente

Pré-requisitos: Node 22 e um projeto Firebase (Authentication com
e-mail/senha e Google, Firestore criado).

```bash
npm ci --ignore-scripts
cp .env.example .env.local   # preencha com a config web do seu Firebase
npm run dev
```

A config web do Firebase (`VITE_FIREBASE_*`) é pública por natureza — quem
protege os dados são as regras do Firestore, não o sigilo dessas chaves.

## Variáveis de ambiente

| Variável | Onde | Para quê |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | `.env.local` e Vercel | Config web do Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | `.env.local` e Vercel | Config web do Firebase |
| `VITE_FIREBASE_PROJECT_ID` | `.env.local` e Vercel | Config web do Firebase |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `.env.local` e Vercel | Config web do Firebase |
| `VITE_FIREBASE_APP_ID` | `.env.local` e Vercel | Config web do Firebase |
| `VITE_FIREBASE_MEASUREMENT_ID` | opcional | Analytics (pode ficar vazia) |
| `FIREBASE_SERVICE_ACCOUNT` | **só na Vercel** (nunca no frontend) | JSON completo da chave de serviço do Firebase Admin, usado por `api/` e `server/` |

A chave de serviço é gerada no console do Firebase em
**Configurações do projeto → Contas de serviço → Gerar nova chave privada**.
Ela dá acesso total ao banco: nunca commite, nunca cole em chat e nunca
prefixe com `VITE_` (isso a exporia no navegador).

## Publicando as regras do Firestore

As regras **não** sobem com o deploy da Vercel. Sempre que `firestore.rules`
mudar, publique manualmente:

1. Abra o [console do Firebase](https://console.firebase.google.com) e entre no projeto.
2. **Firestore Database → aba Regras**.
3. Selecione tudo (Ctrl+A), cole o conteúdo atual de `firestore.rules` e clique em **Publicar**.
4. Se o console apontar erro de sintaxe, não publique — corrija o arquivo primeiro.

O mesmo vale para `storage.rules` (**Storage → Regras**), se um dia ele mudar.

> Ordem segura ao lançar uma mudança que altera código e regras: publique o
> código primeiro só se ele funcionar com as regras antigas; caso contrário,
> publique as regras imediatamente após o merge e teste criar OS como
> atendente e como admin.

## Testes e CI

```bash
npm run lint        # ESLint (frontend, api, server, scripts, testes)
npm run typecheck   # tsc sobre o núcleo (src/lib, src/api, api, server)
npm test            # testes unitários
npm run build       # build de produção
npm run test:rules  # regras do Firestore no emulador (precisa de Java 21)
```

O CI (`.github/workflows/ci.yml`) roda tudo isso em push na `main` e em
pull requests: job `checks` (lint, typecheck, unitários, build) e job
`firestore-rules` (emulador). Não mergeie com CI vermelho.

## Estrutura

```
src/pages/        telas (Dashboard, Ordens, Clientes, Financeiro, Plataforma…)
src/components/   componentes, incl. ui/ (shadcn)
src/lib/tenant.js núcleo de dados: listas paginadas, transações de OS,
                  conversão de orçamento, auditoria e histórico
src/lib/          auth, tenant, planos, monitoramento de erro
api/              funções serverless da Vercel
server/           Firebase Admin (só servidor)
firestore.rules   regras de segurança e validação do banco
tests/            unitários e testes de regras
scripts/          utilitários administrativos (ex.: backfill de trial)
```

## Monitoramento de erro

Erros não tratados no navegador são registrados na coleção `clientErrors`
(com limite por sessão e sem dados sensíveis) e aparecem no painel da
plataforma em “Erros recentes do aplicativo”. Só o `platform_admin` lê
essa coleção.
