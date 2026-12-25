# Servidor do SCPVerse

Um Worker da Cloudflare com um banco D1: relatos da portaria, login do Google, progresso em dois aparelhos, votos, pessoas de plantão e apoio pela Stripe. O site pergunta em `/api/status` o que está aberto e só mostra essas partes.

- **Para o dono, no dia de ligar:** `PASSO-A-PASSO.md`.
- **Privacidade e termos:** `src/data/legal.ts`, no site. Mudou o que o servidor guarda? O texto muda no mesmo dia, com a data.

## Para quem mexe no código

- `npm test` dentro de `servidor/` (Node 24, nada para instalar). Os testes usam as migrações de verdade sobre `node:sqlite`, e o código de verdade do site (`store.ts`, `transfer.ts`, `online.ts`) conversando com este servidor.
- Tipos: `../site/node_modules/.bin/tsc -p .` no projeto, ou `node_modules/.bin/tsc -p servidor` no repositório público.
- `src/index.ts` só exporta o servidor. Rota nova entra em `ROUTES`, em `src/app.ts`, e o teste de CSRF passa por ela sozinho.
- **As regras de juntar duas pastas são um arquivo só, em dois lugares:** `site/src/data/join.ts` e `src/join.ts`, letra por letra iguais. Mude no site e copie por cima. O teste recusa diferença.
- Página nova que promete "fica neste navegador" entra em `STAYS`, nesse mesmo arquivo. O teste lê as páginas e cobra.
- `wrangler.jsonc` é um modelo escrito para a **raiz** do repositório público. `_headers.modelo` vira `public/_headers`.
- Migração nova: outro arquivo numerado, com `IF NOT EXISTS`, sem gatilho e sem comentário com traços, para poder ser colada no painel.
- Tipo novo de votação: uma linha em `POLLS`, em `src/votes.ts`.

### A versão da pasta
`rev` é "quantas vezes a pasta foi esvaziada", um ponto e um sorteio (`2.k3f…`). O aparelho manda a última que viu:
- **igual à daqui:** o que chega substitui.
- **diferente:** as duas são juntadas. No que o aparelho não mexeu (`same`), vale a daqui.
- **de antes de esvaziar:** 409 `emptied`, e nada é gravado até a pessoa escolher.

## Site e servidor juntos, neste computador
`node servidor/test/local.ts 5390` (a partir do projeto, com o site construído) abre o site com o servidor de verdade, um banco na memória e um Google de mentira. `OFF=GOOGLE_CLIENT_ID,STRIPE_WEBHOOK_SECRET` antes do comando mostra como fica sem essas chaves.

