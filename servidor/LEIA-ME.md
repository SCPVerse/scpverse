# Servidor do SCPVerse

Um Worker da Cloudflare com um banco D1: relatos da portaria, login do Google, progresso em dois aparelhos, votos, pessoas de plantão, a vigília do 173, bilhetes, setores, a sala da dupla e apoio pela Stripe. O site pergunta em `/api/status` o que está aberto e só mostra essas partes.

- **Para o dono, no dia de ligar:** `PASSO-A-PASSO.md`.
- **Privacidade e termos:** `src/data/legal.ts`, no site. Mudou o que o servidor guarda? O texto muda no mesmo dia, com a data.

## Para quem mexe no código

- `npm test` dentro de `servidor/` (Node 24, nada para instalar). Os testes usam as migrações de verdade sobre `node:sqlite`, e o código de verdade do site (`store.ts`, `transfer.ts`, `online.ts`, `online-more.ts`) conversando com este servidor.
- Tipos: `../site/node_modules/.bin/tsc -p .` no projeto, ou `node_modules/.bin/tsc -p servidor` no repositório público.
- `src/index.ts` só exporta o servidor e a classe `PairRoom`, que o `wrangler.jsonc` chama pelo nome. Rota nova entra em `ROUTES`, em `src/app.ts`, e o teste de CSRF passa por ela sozinho.
- **As regras de juntar duas pastas são um arquivo só, em dois lugares:** `site/src/data/join.ts` e `src/join.ts`, letra por letra iguais. Mude no site e copie por cima. O teste recusa diferença.
- Página nova que promete "fica neste navegador" entra em `STAYS`, nesse mesmo arquivo. O teste lê as páginas e cobra.
- `wrangler.jsonc` é um modelo escrito para a **raiz** do repositório público. `_headers.modelo` vira `public/_headers`.
- Migração nova: outro arquivo numerado, com `IF NOT EXISTS`, sem gatilho e sem comentário com traços, para poder ser colada no painel.
- Tipo novo de votação: uma linha em `POLLS`, em `src/votes.ts`.
- Tabela nova com o número da conta: entra em `takeAway` e em `eraseAll`, em `src/account.ts`. Limite novo por conta (`take(c, …, a.id)`): entra em `COUNTED`, no mesmo arquivo. Os testes cobram os dois.
- O começo do site (`beta`) acaba em `BETA_END`, em `src/beta.ts`, no mesmo dia em que o aviso sai de `site/src/data/beta.ts`.

### A sala da dupla
As regras estão em `src/room.ts`, que não sabe nada da Cloudflare. `src/pair-room.ts` é a casca: um Durable Object que dorme entre as mensagens. Não há relógio rodando: o que aconteceu enquanto a sala dormia é calculado pela hora de cada mensagem. O registro é gravado só quando alguém entra ou sai.

A porta fecha com um número: 4000 acabou, 4004 a sala não existe, 4008 sem sinal, 4009 cheia, 4029 mensagens demais. Os mesmos números estão em `site/src/online-more.ts`.

### A versão da pasta
`rev` é "quantas vezes a pasta foi esvaziada", um ponto e um sorteio (`2.k3f…`). O aparelho manda a última que viu:
- **igual à daqui:** o que chega substitui.
- **diferente:** as duas são juntadas. No que o aparelho não mexeu (`same`), vale a daqui.
- **de antes de esvaziar:** 409 `emptied`, e nada é gravado até a pessoa escolher.

## Site e servidor juntos, neste computador
`node servidor/test/local.ts 5390` (a partir do projeto, com o site construído) abre o site com o servidor de verdade, um banco na memória e um Google de mentira. `OFF=GOOGLE_CLIENT_ID,STRIPE_WEBHOOK_SECRET` antes do comando mostra como fica sem essas chaves, e `OFF=PAIR` fecha a sala da dupla. Para testar a dupla, abra duas janelas no mesmo endereço.

Endereços que só existem aqui:
- `/pretend-later?min=10` ou `?days=7` adianta o relógio do servidor.
- `/pretend-votes?poll=end.scp-079&n=25` enche uma votação.

