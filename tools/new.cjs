// npm run new 1234 read|game   Opens src/scp/1234 with the files a new SCP needs, and says what is still to be done outside it.
// Every blank is written FALTA: and the build does not pass while there is one (tools/folders.ts).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), root = path.join(__dirname, '..')
const [n, kind] = process.argv.slice(2), dir = path.join(root, 'src/scp', n ?? '')
if (!/^\d{3,4}$/.test(n ?? '') || !/^(read|game)$/.test(kind ?? '')) { console.log('npm run new 1234 read   ou   npm run new 1234 game'); process.exit(1) }
if (fs.existsSync(dir)) { console.log(`src/scp/${n} já existe. Para refazer: src/scp/README.md, "Refazer um SCP"`); process.exit(1) }
const game = kind === 'game', day = new Date().toLocaleDateString('sv'), F = 'FALTA:'
const T = `const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })`
const acs = (id) => `{
    ${id}contain: 'euclid', origin: 'ours', // ${F} a classe da ficha
    why: { disrupt: x('${F}', '${F}'), risk: x('${F}', '${F}') },
  }`
const files = {
  'original.md': `# SCP-${n}: o que a ficha original diz
> Data: ${day} · Tipo: referência · Status: rascunho

- **Ficha:** https://scpwiki.com/scp-${n}, de ${F} autor na caixa de licença do artigo, nunca de memória

## Fatos, um por linha
1. ${F}

## O que a página deixa de fora, e por quê
- ${F}
`,
  'NOTES.md': `# SCP-${n}: notas
> Data: ${day} · Tipo: notas · Status: rascunho

Leia antes de mexer. O que a ficha original diz está em \`original.md\`.

## A ideia
${F} uma frase com a ideia central da ficha, e o que a pessoa faz ou vê por causa dela.

## Decisões do dono

## Pontos fracos

## Arquivos
| Arquivo | O que tem |
|---|---|
| \`${game ? 'page' : 'read'}.ts\` | ${F} |
`,
  'check.cjs': `// SCP-${n}: ${F} what only this page does. The model is src/scp/096/check.cjs; what \`open\` and \`ok\` give is at the top of tools/check/scp.cjs.
module.exports = async ({ open, ok }) => {
  const p = await open({ at: '${game ? 'play' : 'scp'}', w: 390 })
  ok(false, '${F} o teste desta página')
  await p.context().close()
}
`,
  'data.ts': `// SCP-${n}: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'
${game ? `\n${T}\n` : ''}
export const data: Data = {${game ? `
  scp: {
    id: '${n}',
    name: x('${F}', '${F}'),
    link: { id: '173', why: x('${F}', '${F}') },
    cls: 'euclid',
    author: '${F}',
    route: '/scp/${n}',
    site: null,
    loc: [0, 0], // ${F} latitude and longitude, chosen by us when the file gives none
    hook: x('${F} doze palavras, com algo que se mede', '${F}'),
  },
  room: { floor: 'near', act: x('${F}', '${F}'), line: x('${F}', '${F}') },` : ''}
  care: {}, // ${F} what the page warns about (src/data/care.ts); {} is "looked at, nothing"
}
`,
  'card.ts': `// SCP-${n}: what its cover and its page show of it: the class${game ? ', the button' : ''}, the colour.
import type { Card } from '../kinds'

${T}

export const card: Card = {
  acs: ${acs(`id: '${n}', `)},${game ? `
  button: '', // ${F} src/ui/play-things.ts says how it is written` : ''}
  ink: '#d32f1e', // ${F} the colour of the page
}
`,
  'archive.ts': `// SCP-${n}: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

export const archive: Archive = {
  nick: '${F} both languages, no accents',
}
`,
  'style.css': `/* root: .${game ? 'sp' : 'rd'}-${n} */\n`,
  ...(game ? {
    'page.ts': `// SCP-${n}: ${F} the idea in one sentence.
import './style.css'
import { scpPage } from '../../ui/scp-page'

// ${F} the page. A short example: src/scp/426/page.ts. The cover is front.ts (src/ui/front.ts)
export const view = () => scpPage({} as Parameters<typeof scpPage>[0])
`,
  } : {
    'read.ts': `// SCP-${n} to read: ${F} the idea in one sentence.
import './style.css'
import { esc } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { card } from './card'

${T}

export const view = () => readPage({
  id: '${n}',
  name: x('${F}', '${F}'),
  hook: x('${F}', '${F}'),
  author: '${F}',
  acs: card.acs!,
  ours: x('${F} what SCPVerse made up', '${F}'),
  left: [],
  next: { id: '173', name: x('${F}', '${F}'), why: x('${F}', '${F}') },
  // the pieces are explained at the top of src/ui/read-page.ts
  body: (L, p) => \`\${p.bar}<h1>\${esc(x('${F}', '${F}')[L])}</h1>\${p.left}\${p.next}\${p.credit}\${p.ours}\${p.source}\${p.licence}\`,
})
`,
  }),
}
// what the old lists already say of it has to move into the folder, or the build stops (tools/folders.ts)
const lists = [...fs.readdirSync(path.join(root, 'src/data')).filter((f) => /^(acs|alias|care|clearance|emblems.*|stamps)\.ts$/.test(f)).map((f) => `src/data/${f}`), ...fs.readdirSync(path.join(root, 'src/data/short')).map((f) => `src/data/short/${f}`)]
const move = lists.flatMap((f) => fs.readFileSync(path.join(root, f), 'utf8').split(/\r?\n/).flatMap((l, i) => (new RegExp(`(?:^\\s*|[{,]\\s*)'${n}':`).test(l) ? [`${f}:${i + 1}`] : [])))
fs.mkdirSync(dir)
for (const f in files) fs.writeFileSync(path.join(dir, f), files[f])
try { execFileSync(process.execPath, [path.join(root, 'tools/folders.ts')], { stdio: 'pipe' }) } catch { /* it complains about the blanks, and should */ }
console.log(`src/scp/${n}: ${Object.keys(files).join(', ')}

Primeiro original.md, com a ficha inteira lida. Depois NOTES.md. Só então a página.
Procure ${F} na pasta; a montagem não passa enquanto houver um.

Fora da pasta:
${[
    ...move.map((l) => `${l} já fala dele: leve a linha para a pasta (short.ts, emblem.ts…, veja src/scp/kinds.ts) e apague de lá`),
    `npm run where ${n}: o que o site já diz dele`,
    game && `src/data/scps.ts, ORDER: o lugar dele na lista`,
    game && `src/data/rooms.ts, DOORS, e src/views/rooms/plan.ts: onde fica a porta; o desenho dela em room.ts, na pasta`,
    `emblem.ts, stamp.ts e short.ts, na pasta: a capa no fichário, o carimbo e o resumo (src/scp/kinds.ts)`,
    `tape.ts, na pasta, e o número em src/data/tapes.ts, se tiver fita`,
    game && `node tools/check/capa.cjs ${n}: a imagem da capa`,
    `node tools/check/pictures.cjs scp-${n}: a foto do link, nas duas línguas`,
    `LICENCAS.md: uma linha para tudo que veio de fora`,
    `npm run check ${n}, e olhar as fotos`,
  ].filter(Boolean).map((l) => `- ${l}`).join('\n')}`)
