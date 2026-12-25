# Servidor do SCPVerse

Um Worker da Cloudflare com um banco D1: relatos da portaria, login do Google, progresso em dois aparelhos, votos, pessoas de plantão e doações. Nada está no ar ainda, e o site não o chama.

- **Para o dono, no dia de ligar:** `PASSO-A-PASSO.md`.
- **Política de privacidade, em rascunho:** `privacidade.md`.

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

## No dia de ligar no site
O servidor pode subir sem nada disto. Cada bloco é um envio.

**Portaria (etapa 5 do passo a passo):** em `src/data/support.ts`, `links.reportUrl: '/api/contact'`.

**Contas (etapa 6):**
1. `src/online.ts`: `const API = '/api' as string | null`.
2. `src/views/files.ts`, frase `mineL`, só para quem entrou. Sem conta, a frase de hoje continua certa.
   - en: `Kept in this browser and in your account. What a page says stays in this browser stays here.`
   - pt-BR: `Guardado neste navegador e na sua conta. O que uma página diz que fica neste navegador fica só aqui.`
3. `src/views/files.ts`, botão de esvaziar: para quem entrou, `emptyFolder()` no lugar de `clearMine()`.
4. Ao abrir o site com conta: `keepInStep(conta.codename, (motivo) => …)`. A página trata os quatro motivos descritos em `Stop`. O `other` pergunta "Esta pasta é sua?" antes de juntar.
5. Ao sair: "Quer esvaziar a pasta deste aparelho?" (`emptyHere()`), e a opção "Sair de todos os aparelhos" (`signOut(true)`).
6. Antes do botão do Google: a pergunta da idade e o endereço da política.
