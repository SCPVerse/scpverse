# SCPVerse

A fan-made place inside the SCP universe. Every SCP has its own page, and every page works the way that SCP works: you keep your eyes on 173, you wait for a sleeping eel to forget your name, you try not to take a third candy.

[Português](#português) · Made with TypeScript, Vite, SVG, canvas and three.js. No framework, no ads, no tracking.

> SCPVerse is not affiliated with the SCP Wiki. The articles, characters and ideas belong to their authors. Read the originals at [scp-wiki.wikidot.com](https://scp-wiki.wikidot.com/).

## Run it

```sh
npm install
npm run dev      # http://localhost:5317
npm run build    # type check + dist/
```

Handy addresses while testing: `?gate=off` skips the entrance, `?lang=en|pt-BR` picks the language, `?calm=1` turns on calm mode, `?stuck=3` makes help appear sooner.

## Where things are

| What | Where |
|---|---|
| One SCP page | `src/views/pages/scpNNN.ts` and `.css` |
| Rooms (monitor, site, files, tapes, cameras) | `src/views/` |
| List of SCPs, rooms, covers | `src/data/` |
| Sound and voices | `src/audio/`, `public/audio/` |
| Origin and licence of everything that came from outside | `LICENCAS.md` |

## Help

Found a mistake in the lore, a broken control, a typo? [Open an issue](../../issues/new/choose). Want to build? Read [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

- Text, art and sound derived from the SCP universe: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Each page credits the author of its article, and `#/credits` lists everything.
- Files from other people keep their own licence, listed in `LICENCAS.md`.
- Code: MIT, see `LICENSE`.

---

## Português

Um lugar feito por fãs dentro do universo SCP. Cada SCP tem a sua página, e cada página funciona do jeito daquele SCP: você mantém os olhos no 173, espera uma enguia adormecida esquecer o seu nome, tenta não pegar o terceiro doce.

O SCPVerse não tem ligação com a SCP Wiki. Os textos, personagens e ideias são de quem os escreveu. Leia os originais na [SCP Wiki](https://scp-wiki.wikidot.com/).

Achou um erro de lore, um controle ruim, uma palavra errada? [Conte para a gente](../../issues/new/choose). Quer construir junto? Leia o [CONTRIBUTING.md](CONTRIBUTING.md).

Textos, arte e som derivados do universo SCP: CC BY-SA 3.0, com crédito a cada autor em `#/credits`. Código: MIT.
