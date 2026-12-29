# SCPVerse

**The place where you step inside the SCPs instead of only reading about them.**

### [scpverse.com](https://scpverse.com) · [Português](#português)

| | |
|---|---|
| [![A tall concrete statue in a dark cell, a man in orange sweeping the floor behind it, and a bar that shows how dry your eyes are](docs/scp-173.jpg)](https://scpverse.com/play/173)<br>**SCP-173.** Keep your eyes on the statue. It moves when everyone blinks. | [![A copper clockwork machine with two booths, a dial with five settings, a shelf of things to put in, and a clipboard for the tests](docs/scp-914.jpg)](https://scpverse.com/play/914)<br>**SCP-914.** Put something in, choose a setting, wind the key. Even your pointer can go in. |
| [![Two friends talk on the green boards of a park bench, one line on each board, with leaves falling](docs/scp-3002.jpg)](https://scpverse.com/scp/3002)<br>**SCP-3002.** Two friends on a bench share a memory. Then you find out who else has it. | [![A cutaway of an underground building, floor by floor, with a small drawn scene in every room](docs/the-site.jpg)](https://scpverse.com/rooms)<br>**The Site.** Every room of the building, from the roof down to the cells. |

SCPVerse is a free fan site, in English and Portuguese, for people who are new to the [SCP Foundation](https://scp-wiki.wikidot.com/), people who stopped following it and people who never stopped. No ads, no tracking, and you don't need an account.

More than a hundred SCPs have a page of their own, and each page works the way that SCP works. The other files are in a searchable index of almost ten thousand, each with its class, its author and a link to the original.

> SCPVerse is not affiliated with the SCP Wiki. The articles, characters and ideas belong to their authors. Every page names its author and links to the article. Please read the originals.

## Good places to start

| | |
|---|---|
| [Everything in one minute](https://scpverse.com/first) | You have never heard of the SCP Foundation |
| [The monitor](https://scpverse.com/) | A globe with what is happening now |
| [Files](https://scpverse.com/files) | You have a number in mind, or a mood |
| [Reading trails](https://scpverse.com/trails) | You want someone to pick the order for you |
| [Recovered tapes](https://scpverse.com/tapes) | You would rather watch |

## Run it on your computer

You need [Node.js](https://nodejs.org/) 24.

```sh
npm install
npm run dev      # http://localhost:5317
npm run build    # type check, then dist/
```

The site runs without the server. The server adds accounts, groups and the addresses of the files that have no page of their own. Its instructions are in [`servidor/LEIA-ME.md`](servidor/LEIA-ME.md), in Portuguese.

Useful while testing, at the end of an address:

| | |
|---|---|
| `?gate=off` | skips the entrance |
| `?lang=en` or `?lang=pt-BR` | picks the language |
| `?calm=1` | turns on calm mode, with no flashing or shaking |
| `?stuck=3` | makes help appear sooner |

## Where things are

Made with TypeScript, Vite, SVG, canvas and three.js, without a framework.

| What | Where |
|---|---|
| An SCP with a game | `src/views/pages/scpNNN.ts` and `.css` |
| An SCP to read | `src/views/read/rNNN.ts` |
| The rooms: monitor, files, tapes, cameras | `src/views/` |
| Lists of SCPs, rooms, trails and tapes | `src/data/` |
| The two languages | `src/i18n/` |
| Sound and voices | `src/audio/`, `public/audio/` |
| The server | `servidor/` |
| Where everything that came from outside is from, and its licence | [`LICENCAS.md`](LICENCAS.md) |

## Help out

- **You found a mistake** in the lore, a control or a word: [open an issue](../../issues/new/choose). You don't need to know how to code.
- **You are the author of an article** and want something changed or removed: [open an issue](../../issues/new/choose) or use the [contact page](https://scpverse.com/contact).
- **You want to build**: read [CONTRIBUTING.md](CONTRIBUTING.md) first. It is short.

## Licence

| | |
|---|---|
| Text, art and sound based on the SCP universe | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), with every author at [scpverse.com/credits](https://scpverse.com/credits) |
| Files made by other people | Their own licence, listed in [`LICENCAS.md`](LICENCAS.md) |
| Code | MIT, in [`LICENSE`](LICENSE) |

---

## Português

**O lugar onde você entra nos SCPs, em vez de só ler sobre eles.** Em português: [scpverse.com/pt/](https://scpverse.com/pt/)

O SCPVerse é um site de fã, gratuito, em inglês e português, para quem está chegando na [Fundação SCP](https://scp-wiki.wikidot.com/), para quem parou de acompanhar e para quem nunca parou. Sem anúncio, sem rastreio, e não precisa de conta.

Mais de cem SCPs têm uma página própria, e cada página funciona do jeito daquele SCP: você mantém os olhos na estátua, dá corda na máquina, senta no banco com as duas amigas. As outras fichas estão num índice com busca, de quase dez mil, cada uma com a classe, o autor e o link do original.

O SCPVerse não tem ligação com a SCP Wiki. Os textos, personagens e ideias são de quem os escreveu. Toda página diz o autor e leva ao artigo. Leia os originais.

- **Para começar:** [Tudo em um minuto](https://scpverse.com/pt/first), [o monitor](https://scpverse.com/pt/), [as fichas](https://scpverse.com/pt/files).
- **Achou um erro** na lore, num controle ou numa palavra: [conte para a gente](../../issues/new/choose). Não precisa saber programar.
- **É autor de um artigo** e quer mudar ou tirar algo: [abra um aviso](../../issues/new/choose) ou use a [página de contato](https://scpverse.com/pt/contact).
- **Quer construir junto:** leia o [CONTRIBUTING.md](CONTRIBUTING.md). Para rodar no seu computador, os comandos estão [acima](#run-it-on-your-computer).

Textos, arte e som derivados do universo SCP: CC BY-SA 3.0, com cada autor em [scpverse.com/pt/credits](https://scpverse.com/pt/credits). Código: MIT.
