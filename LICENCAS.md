# SCPVerse: licenças de tudo o que entra no site

> Data: 2026-12-17 · Tipo: registro de licenças · Status: vigente

**Resumo:** cada biblioteca, fonte, som e texto de terceiros que entra no site, com versão, origem, licença e data. Nada entra no código antes de ter uma linha aqui. A página `/credits` mostra os créditos para quem visita.

## Bibliotecas (npm)

| Pacote | Versão | Uso | Licença | Origem | Registrado |
|---|---|---|---|---|---|
| cobe | 2.2.1 | Globo de pontos em WebGL e mapa plano (`flatten`) | MIT | https://github.com/shuding/cobe | 2026-12-17 |
| gsap | 3.15.1 | Animação das telas e da página do SCP-173 | Standard "No Charge" GSAP License (Webflow, vigente desde 2025-04-30, revisada 2025-05-30). Uso em site é livre, sem atribuição obrigatória; manter os avisos de copyright no bundle; proibido usar para construir ferramenta visual de animação que concorra com o Webflow. Não é licença aberta: os arquivos do GSAP continuam sob ela mesmo se o código do SCPVerse for publicado em CC BY-SA ou GPL. | https://gsap.com/standard-license | 2026-12-17 |
| lenis | 1.3.31 | Rolagem suave na página do SCP-173 | MIT | https://github.com/darkroomengineering/lenis | 2026-12-17 |
| three | 0.188.0 | Objetos e cenas em 3D (bancada de exame e várias páginas com jogo), carregado só onde é usado | MIT | https://github.com/mrdoob/three.js | 2026-12-23 |
| @types/three | 0.188.0 | Tipos do three (não vai para o navegador) | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped | 2026-12-29 |
| vite | 7.3.8 | Servidor de desenvolvimento e build (não vai para o navegador) | MIT | https://github.com/vitejs/vite | 2026-12-17 |
| typescript | 5.9.3 | Checagem de tipos (não vai para o navegador) | Apache-2.0 | https://github.com/microsoft/TypeScript | 2026-12-17 |
| @mediapipe/tasks-vision | 1.4.0 | Item 35: achar o rosto e a piscada na câmera, só quando a pessoa liga a câmera na cela. O JS entra no bundle; o WASM (`vision_wasm_internal.js` e `.wasm`, 14,8 MB, SHA-256 `f576c8eb…83e3`) foi copiado do pacote para `public/mediapipe/`, servido pelo site, sem CDN. Licença e NOTICE do pacote guardados em `public/mediapipe/LICENSE.txt` | Apache-2.0 | https://github.com/google-ai-edge/mediapipe · aprovado pelo dono em 2026-12-17 | 2026-12-17 |

## Modelos

| Modelo | Versão | Uso | Licença | Origem | Registrado |
|---|---|---|---|---|---|
| MediaPipe Face Landmarker, `face_landmarker.task` (float16) | 1 (publicado em 2023-05-03; 3 758 596 bytes; SHA-256 `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`) | Item 35: pontos do rosto e as formas "olho esquerdo/direito piscando". Em `public/mediapipe/`, baixado só quando a pessoa liga a câmera. As imagens da câmera ficam no navegador e não são gravadas nem enviadas | Apache-2.0 (cartão do modelo MediaPipe Face Mesh V2) | https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task · aprovado pelo dono em 2026-12-17 | 2026-12-17 |

## Fontes (Google Fonts, hospedadas junto do site)

Aprovadas pelo dono em 2026-12-17. Todas sob SIL Open Font License 1.1 (https://openfontlicense.org): uso livre, inclusive comercial; não se vende a fonte sozinha.

| Família | Uso | Origem |
|---|---|---|
| Sofia Sans | Texto de interface do console | https://fonts.google.com/specimen/Sofia+Sans |
| Sofia Sans Extra Condensed | Títulos do console | https://fonts.google.com/specimen/Sofia+Sans+Extra+Condensed |
| Martian Mono | Dados, relógio, coordenadas, feed | https://fonts.google.com/specimen/Martian+Mono |
| Big Shoulders Stencil | Letreiro de cela na página do SCP-173 | https://fonts.google.com/specimen/Big+Shoulders+Stencil |
| Archivo | Texto da página do SCP-173 e títulos do dossiê | https://fonts.google.com/specimen/Archivo |
| Courier Prime | Corpo do dossiê de papel | https://fonts.google.com/specimen/Courier+Prime |
| Fredoka | Página do SCP-999 (baixada em 2026-12-23) | https://fonts.google.com/specimen/Fredoka |
| Patrick Hand | Letra de mão, onde não há Segoe Print (baixada em 2026-12-27, com o OK do dono, de cdn.jsdelivr.net/fontsource) | https://fontsource.org/fonts/patrick-hand |
| Comic Neue | SCP-3108, onde não há Comic Sans (baixada em 2026-12-27, com o OK do dono, de cdn.jsdelivr.net/fontsource) | https://fontsource.org/fonts/comic-neue |
| Fondamento | SCP-067, onde não há Monotype Corsiva (baixada em 2026-12-27, com o OK do dono, de cdn.jsdelivr.net/fontsource) | https://fontsource.org/fonts/fondamento |
| Caveat | SCP-1893, onde não há Ink Free (baixada em 2026-12-27, com o OK do dono, de cdn.jsdelivr.net/fontsource) | https://fontsource.org/fonts/caveat |
| EB Garamond | Letra de livro, onde não há Palatino (baixada em 2026-12-27, com o OK do dono, de cdn.jsdelivr.net/fontsource) | https://fontsource.org/fonts/eb-garamond |

## Sons

| Origem | Arquivos | Licença | Registrado |
|---|---|---|---|
| Kenney, "UI Audio" (UI SFX Set, Kenney Vleugels), https://kenney.nl/assets/ui-audio | Só os que estão em `public/audio/kenney/` | CC0 1.0 (domínio público). Crédito não é obrigatório; damos assim mesmo. Zip original: SHA-256 `946fc23a63d535d693eb31b2eabb80c8c28d6351e2186b344ceb71b2cb1d5eb6` | 2026-12-17 |
| Sons sintetizados pelo SCPVerse com Web Audio (zumbido do console, bipes de alerta, ambiente, raspar de pedra, zumbido de lâmpada do SCP-173) | Gerados no navegador, sem arquivo | Nossos | 2026-12-17 |
| Falas gravadas, em inglês e português | `public/audio/voz/` | Vozes feitas com IA, lendo textos do SCPVerse. Os textos saem de fichas da SCP Wiki, então as falas seguem sob CC BY-SA 3.0, com o autor da ficha creditado na página dela. Os termos da ferramenta, lidos em 2026-12-29, não pedem crédito a ela nem reclamam a posse do áudio; pedem que ninguém apresente a voz como gente de verdade, e por isso `/credits` diz que é IA | 2026-12-29 |

### Gravações de `public/audio/sons/`

Baixadas em 2026-12-24. Todas foram cortadas, niveladas e convertidas para mp3 mono pelo SCPVerse. A licença foi lida na página de cada arquivo (no archive.org, no campo de licença do item). A mesma lista está em `src/data/sound-credits.ts`. Os recortes de gravação CC BY-SA continuam sob a mesma licença. `torradeira-1` soma duas gravações (estalo de alavanca e mola); nenhum outro som é montagem.

| Gravação | Autor | Licença | Origem | Nomes no site |
|---|---|---|---|---|
| Air vent (Gravity Sound) | Gravity Sound | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Air_vent_(Gravity_Sound).wav | `ventilacao` |
| Drag chair 2 (Gravity Sound) | Gravity Sound | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Drag_chair_2_(Gravity_Sound).wav | `cadeira` |
| Drag chair 6 (Gravity Sound) | Gravity Sound | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Drag_chair_6_(Gravity_Sound).wav | `cadeira` |
| purring happy cat | Minscer | CC0 1.0 | https://freesound.org/people/Minscer/sounds/424355/ | `ronronar` (baixado em 2026-12-26) |
| VHS SFX | Gravy59 | CC0 1.0 | https://commons.wikimedia.org/wiki/File:VHS_SFX.flac | `fita-entra`, `fita-sai` |
| Coffee machine making long coffee | Mathieu Kappler | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Coffee_machine_making_long_coffee.ogg | `cafe` |
| Rubber seal dabbed on ink pad | Subhashish Panigrahi | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Rubber_seal_dabbed_on_ink_pad.ogg | `carimbo` |
| Cement slab falling onto ice; ice crash; | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_ICE | `gelo` |
| Dropping large piece of ice onto cement; | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_ICE | `gelo` |
| Elevator door open & close | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_MACHINES | `elevador-porta` |
| Footsteps; turning off several light switches | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_MECHANICAL | `chave` |
| G16-07-Crickets Near and Far | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_16_17_18_Ambience | `noite` |
| G17-18-Large Hollow Interior | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_16_17_18_Ambience | `loja` |
| G19-15-Single Clock Tower Hits | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_19_20_Bells_Buzzers | `sino-grande` |
| G20-14-Hand Bell | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_19_20_Bells_Buzzers | `sino-mao` |
| G27-03-Metallic Crank | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_27_Creaks | `engrenagem` |
| G31-04-Small Wooden Door | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_31_Doors | `porta-madeira` |
| G31-15-Small Metal Door | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_31_Doors | `porta-metal` |
| G53-16-Water Drip | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_53_54_Water | `goteira` |
| G56-26-Steady Blowing Wind | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/GOLD_TAPE_55_56_Weather-Wind | `vento` |
| Glass bell; medium size | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_BELLS | `elevador-sino` |
| Heavy explosion with reverberation | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_EXPLOSIONS | `explosao` |
| Jail door squeak; could be other large door | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_DOORS | `porta-pesada` |
| Large burst of steam | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_WATER | `vapor` |
| Large machine cycle; turning drum or dryer | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_MACHINES | `maquina` |
| Large spring snaps with a twang | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_CARTOON | `torradeira` |
| Lock opens; could be door; gun or other small | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_MECHANICAL | `trinco` |
| Metal clicks; several takes | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_MECHANICAL | `botao` |
| Metal hits against metal; foley | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_METAL | `metal` |
| R09-01-Metal Door Slam | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Doors | `porta-metal` |
| R09-25-Door Knocks | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Doors | `batida-porta` |
| R09-64-Pen or Tape Scratches | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_1 | `caneta` |
| R09-65-Kindling Fire | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Fire | `fogo` |
| R10-24-Footsteps on Wooden Floor | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Footsteps_1 | `passo-madeira` |
| R10-35-Footsteps in Deep Snow | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Footsteps_2 | `passo-neve` |
| R10-56-Footsteps on Metal Staircase | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Footsteps_2 | `passo-metal` |
| R15-81-Metal Clanking Coins | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_1 | `moeda` |
| R16-33-Chains Dragging | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Metal | `corrente` |
| R17-42-Paper Rattling | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_2 | `papel-grande` |
| R17-54-Turning Magazine Pages | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_2 | `papel` |
| R18-41-Push Broom, Dirty Floor | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_2 | `vassoura` |
| R18-58-Crumple Heavy Paper | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_2 | `papel-grande` |
| R19-07-Footsteps on wood with Leather | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Footsteps_4 | `passo-madeira` |
| R19-10-Sheet of Paper Movement and Crumple | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_2 | `papel` |
| R19-11-Set Cup Down on Table | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_2 | `copo` |
| R19-53-Old Telephone Ringing | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Communications | `telefone` |
| R20-01-Manual Typewriter in Office | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Communications | `escritorio` |
| R20-03-Pull Paper Out of Typewriter | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Communications | `papel-grande` |
| R20-19-Lift and Hang Up Telephone Receiver | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Communications | `telefone-tira`, `telefone-poe` |
| R20-22-1930s Telephone Hang Up | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Communications | `telefone-poe` |
| R21-44-Bureau Drawer | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_2 | `gaveta` |
| R23-15-Several Water Splashes | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Water_1 | `agua` |
| R23-25-Water Splash | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Water_2 | `agua` |
| R26-10-Shaking Heavy Cloth | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_3 | `tecido` |
| R27-45-Footsteps on Hard Surface | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Footsteps_4 | `passo-concreto` |
| R28-55-Thumps on Large Hollow Wooden Surface | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Impacts | `impacto` |
| R29-25-Pouring Water into Bottles | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Water_2 | `despeja` |
| R29-27-Short Impact Sweeteners | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Impacts | `impacto` |
| R29-48-Knocks on Normal Door | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Doors | `batida-porta` |
| R30-19-Foley Bird Flight with Cloth | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/Red_Library_Foley_Props_5 | `asas-papel` |
| Rattling chains or spurs; high metal clinks | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_CHAINS | `corrente` |
| Single heavy explosions 1 | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_EXPLOSIONS | `explosao` |
| Small & medium glass breaking; many takes | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_GLASS | `vidro-quebra` |
| Small glass breaks | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_GLASS | `vidro-quebra` |
| Surf; medium distance; loopable | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_WATER | `mar` |
| Wooden door opens and closes | USC HMH Foundation Moving Image Archive, digitised by Craig Smith | CC0 1.0 | https://archive.org/details/SSE_Library_DOORS | `porta-madeira` |
| WWS Electrichandleverpress | Work With Sounds / Konrad Gutkowski | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:WWS_Electrichandleverpress.ogg | `alavanca`, `torradeira` |
| WWS Wallclockwithweightticking | Work With Sounds / Technical Museum of Slovenia | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:WWS_Wallclockwithweightticking.ogg | `relogio` |
| WWS MacintoshSE30startandformatafloppydisk | Work With Sounds / Torsten Nilsson | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:WWS_MacintoshSE30startandformatafloppydisk.ogg | `monitor` |
| WWS UPS8211uninterruptiblepowersupply | Work With Sounds / Torsten Nilsson | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:WWS_UPS8211uninterruptiblepowersupply.ogg | `lampada` |
| Old book | cori (PDSounds) | Public domain | https://commons.wikimedia.org/wiki/File:Old_book.ogg | `livro` |
| Coin dropped on wooden floor | ezwa (PDSounds) | Public domain | https://commons.wikimedia.org/wiki/File:Coin_dropped_on_wooden_floor.ogg | `moeda` |
| Rain on a veranda and t | ezwa (PDSounds) | Public domain | https://commons.wikimedia.org/wiki/File:Rain_on_a_veranda_and_t.ogg | `chuva` |
| Espresso machine | hugh (PDSounds) | Public domain | https://commons.wikimedia.org/wiki/File:Espresso_machine.ogg | `cafe` |
| Rejection letter cut into pieces | hugh (PDSounds) | Public domain | https://commons.wikimedia.org/wiki/File:Rejection_letter_cut_into_pieces.ogg | `tesoura` |
| Car stereo tapedeck | stephan (PDSounds) | Public domain | https://commons.wikimedia.org/wiki/File:Car_stereo_tapedeck.ogg | `fita-entra`, `fita-sai` |

## Texto e conceitos da SCP Wiki

| Obra | Autor | Licença | Como usamos |
|---|---|---|---|
| "SCP-173", https://scp-wiki.wikidot.com/scp-173 | Moto42 | CC BY-SA 3.0 | Resumo e ficha reescritos com nossas palavras, em inglês e português. O resumo é obra derivada e também fica sob CC BY-SA 3.0. |
| Conceito da Fundação SCP, classes de objeto, Sites | SCP Wiki (https://scp-wiki.wikidot.com) | CC BY-SA 3.0 | Nomes e conceitos gerais. Crédito à wiki. |

## Arte da SCP Wiki (rodadas 9 e 10)

Baixada em 2026-12-17. Os originais ficam sem mudança em `arte-wiki/original/` (fora da pasta servida; somas em `arte-wiki/SHA256SUMS.txt`). As cópias do site ficam em `src/insignias/`, geradas por `scripts/derive-insignias.mjs`. Todas são **modificadas pelo SCPVerse** (script, estilos, ids e metadados de editor removidos; as duas tintas viraram classes para recolorir) e continuam sob CC BY-SA 3.0. O catálogo que gera a página de créditos é `src/data/insignias.ts`.

| Arquivo | Autor | Licença | Como a licença foi conferida | Origem |
|---|---|---|---|---|
| `scp-logo.svg` (logo da Fundação, versão SVG) | Dr_Grom & anqxyr; derivado de `logo_250.png`, de Far2 & aelanna | CC BY-SA 3.0 | Quadro de licença da página art:foundation-icons ("Author: Dr_Grom & anqxyr · License: CC BY-SA 3.0 · Derivative of: logo_250.png"); o guia de licenças da wiki confirma o logo sob CC BY-SA 3.0 | https://o5command-int.wdfiles.com/local--files/tech-team:graphic-templates/scp-logo.svg |
| Ícones do ACS: `safe`, `euclid`, `keter` (contenção); `dark`, `vlam`, `keneq`, `ekhi`, `amida` (perturbação); `notice`, `caution`, `warning`, `danger`, `critical` (risco) | Woedenaz | CC BY-SA 3.0 | Sem quadro de licença por ícone. A página do componente é CC BY-SA 3.0 "unless otherwise stated" e diz que o sistema foi "compiled primarily by Woedenaz"; o guia do ACS diz que o sistema "was created by Woedenaz" com ajuda de The Great Hippo, Rounderhouse, djkaktus, Yossipossi, Captain Kirby, CadaverCommander, Uncle Nicolini, aismallard, Jade Skylar, Lt Flops e Sterbai; a janela "Info" de cada arquivo mostra Woedenaz como quem enviou. **Decisão para o dono vetar se quiser.** | https://scp-wiki.wdfiles.com/local--files/component:anomaly-class-bar/<nome>-icon.svg |

Rodada 10: o Arquivo de Insígnias (`/archive`) mostra 83 peças: as abaixo, mais as dos Sítios (A6) e as lusófonas, cada uma na sua seção. As cópias dele ficam em `public/arquivo/`, geradas por `scripts/derive-arquivo.mjs` só com limpeza de segurança (comentários, metadados de editor, `<script>`, atributos de evento; o script recusa qualquer link para fora). Nas que já vinham limpas a cópia é igual ao original. O catálogo diz, peça por peça, se a cópia é "recolorida e limpa", "limpa" ou "sem mudança". O AWCY? animado ganha também uma cópia parada para o modo calmo.

| Arquivo | Autor | Licença | Quadro de licença em | Origem |
|---|---|---|---|---|
| `scp-logo-pt.svg` (ramo lusófono) | Dr_Grom; derivado de `scp-logo-pt-400.png`, de Silvacrest | CC BY-SA 3.0 | art:foundation-icons | o5command-int.wdfiles.com (mesmo endereço do logo principal, **para o dono vetar se quiser**) |
| `scpoffices_logo.svg` | Woedenaz | CC BY-SA 3.0 | art:foundation-icons | scp-wiki.wikidot.com (theme:scp-offices-theme) |
| `AESTHETIC_logo.svg` | Woedenaz | CC BY-SA 3.0 | art:foundation-icons | scp-wiki.wdfiles.com (theme:aesthetic-theme) |
| `Outline.svg` | Woedenaz, editado por Jerden; derivado de `AESTHETIC_logo.svg` | CC BY-SA 3.0 | art:foundation-icons | scp-wiki.wdfiles.com (art:foundation-icons) |
| `telecom-office.svg` | Jerden; derivado de `TMOwhite.png`, de Agente Shuffle | CC BY-SA 3.0 | art:foundation-icons | scp-wiki.wdfiles.com (jerden-insignia) |
| `DeDLogo.svg` | Calibold | CC BY-SA 3.0 | art:foundation-icons | scp-wiki.wdfiles.com (theme:decom-dept) |
| `department-of-other.svg` | Jerden | CC BY-SA 3.0 | art:foundation-icons | scp-wiki.wdfiles.com (jerden-insignia) |
| `procurement-liquidation-dept.svg` | Jerden; derivado de "DeptCon Logo Black", de Grigori Karpin | CC BY-SA 3.0 | art:foundation-icons | scp-wiki.wdfiles.com (jerden-insignia) |
| `insurgency.svg` | ubergoober | CC BY-SA 3.0 | art:groups-of-interest | scp-wiki.wdfiles.com (scp-9009) |
| `Are_We_Cool_Yet?_Logo_(AnimatedSVG).svg` | ukwhatn, a partir do trabalho de djkaktus (`AWCY.png`) | CC BY-SA 3.0 | art:groups-of-interest | scp-wiki.wdfiles.com (art:groups-of-interest) |
| `Horizon-Imperium.svg`, `City-States-Broken-God.svg` | Jerden | CC BY-SA 3.0 | art:groups-of-interest | scp-wiki.wdfiles.com (art:doctors-of-the-church-hub) |
| `Chicago-Spirit.svg`, `Herman-Fuller-2.svg` | Jerden | CC BY-SA 3.0 | art:groups-of-interest | scp-wiki.wdfiles.com (jerden-insignia) |
| `oneiroi_1.svg` | Aethris | CC BY-SA 3.0 | art:groups-of-interest | scp-wiki.wdfiles.com (art:groups-of-interest) |
| `three-moons-initiative-icon.svg` | daveyoufool | CC BY-SA 3.0 | art:groups-of-interest | scp-wiki.wdfiles.com (art:groups-of-interest) |
| Ícones do ACS: `thaumiel`, `neutralized`, `pending`, `explained`, `esoteric`, `apollyon`, `archon`, `cernunnos`, `decommissioned`, `hiemal`, `tiamat`, `ticonderoga`, `uncontained` | Woedenaz | CC BY-SA 3.0 | mesma base dos ícones do ACS acima (licença padrão da página; **para o dono vetar se quiser**) | scp-wiki.wdfiles.com (component:anomaly-class-bar) |

Onde aparece: logo no portão, no boot (se desenha e acende), no cabeçalho e no ícone da aba (`public/favicon.svg`, gerado do mesmo arquivo); o mesmo logo nos ícones de instalar (`public/app-192.png` e `app-512.png`); ícone da classe no cartão do alerta e no marcador do globo; barra de classes na ficha de cada SCP com página própria (`src/ui/acs-bar.ts`) e, só com os ícones, em `/file/<número>`. Ícones de Woedenaz, CC BY-SA 3.0, recoloridos; o desenho em volta é do SCPVerse, sob a mesma licença. Só aparecem as classes que a ficha original usa.

Na versão em português, o portão mostra `scp-logo-pt.svg` nas cores originais no lugar do logo principal. Todas as outras peças da rodada 10 aparecem só no Arquivo de Insígnias e na página de créditos.

## Sítios da lista principal (A6)

Baixadas em 2026-12-29, com o OK do dono. Originais intactos em `arte-wiki/original/`, com SHA-256; as cópias de `public/arquivo/` só passaram pela limpeza de segurança. As três que vieram em PNG (7, 43 e 87) foram reduzidas e viraram WebP. Todas sob CC BY-SA 3.0. Autores lidos um a um nos quadros de licença de https://scp-wiki.wikidot.com/secure-facilities-locations e https://scp-wiki.wikidot.com/art:secure-facilities-locations.

| Arquivo | Autor | Feito a partir de |
|---|---|---|
| `Site-06`, `12`, `19`, `36`, `41`, `45` (Austrália), `45-PH` (Las Vegas), `50`, `64`, `65`, `77`, `81`, `84`, `107`, `184` | Jerden, a partir do trabalho de HarryBlank | |
| `Site-44`, `Site-228` | Jerden | conferidos na página de insígnias dele (art:secure-facilities-locations) |
| `Site-11` | Jerden | brasão da diocese de Lansing, de Jayarathina (CC BY-SA 3.0) |
| `Site-15` | Jerden | logo do Infotech Department, de EstrellaYoshte (CC BY-SA 3.0) |
| `Site-28` | Jerden | logo do Department of Artistic Anomalies, de EstrellaYoshte (CC BY-SA 3.0) |
| `Site-80` | Jerden | brasão do condado de Örebro, de Lokal_Profil (CC BY-SA 2.5) |
| `Site-120` | Jerden | `ontologo2`, de Jakob17 e Ralliston (CC BY-SA 3.0) |
| `Site-666` | Jerden e Rounderhouse | |
| `Site-188` | Sinking_Otter | |
| `Site-43`, `Site-87` | HarryBlank | |
| `Site-7` (as plataformas do Alasca) | HarryBlank | quadro de licença do dossiê do Site-7. O `Site-7.svg` de Jerden, com a bandeira da Rússia, é de outro Site-7 e não foi usado |

## Instalações da Fundação Lusófona (rodada 11)

Baixadas em 2026-12-23. Originais intactos em `arte-wiki/original/`, com SHA-256; as cópias de `public/arquivo/` só passaram pela limpeza de segurança e mantêm as cores.

| Arquivo | Autor | Licença | Como foi conferida | Origem |
|---|---|---|---|---|
| `Site-PT1`, `PT4`, `PT5`, `PT7`, `PT10`, `PT13`, `PT17`, `PT19`, `PT25`, `PT33` e `Area-PT2`, `Area-PT9` (`.svg`) | Jerden | CC BY-SA 3.0 | Texto da página https://scp-pt-br.wikidot.com/instalacoes-seguras: criadas pelo Jerden, "disponíveis nesta página sob CC-by-SA 3.0", com uso livre fora dela | scp-wiki.wdfiles.com (jerden-insignia) |
| `Site-PT20.svg` | Jerden | CC BY-SA 3.0 | mesma página | scp-pt-br.wdfiles.com (instalacoes-seguras) |
| Resumos das 12 instalações | Equipe e autores do SCP-PT-BR; resumo do SCPVerse | CC BY-SA 3.0 | Licença padrão da página | https://scp-pt-br.wikidot.com/instalacoes-seguras |
| Frases de SCP-914 (Dr Gears), 999 (ProfSnider), 087 (Zaeyde), 055 (qntm & CptBellman), 426 (Flah) | Autores ao lado; frases do SCPVerse | CC BY-SA 3.0 | Página principal de cada artigo lida em 2026-12-23 (os documentos 087-I a IV, à parte, não) | scp-wiki.wikidot.com |

## Textos e páginas da SCP Wiki (rodada 12 em diante)

Artigos lidos em 2026-12-23. Resumos, frases e simulações são do SCPVerse, sob a mesma licença. Autores conferidos no quadro de licença da página ou em https://scp-wiki.wikidot.com/attribution-metadata.

| Obra | Autor | Licença | Uso |
|---|---|---|---|
| SCP-4666 | Hercules Rockefeller | CC BY-SA 3.0 | página própria, câmera, alerta |
| SCP-895 | Aelanna | CC BY-SA 3.0 | câmera |
| SCP-914 | Dr Gears | CC BY-SA 3.0 | página própria, câmera, alerta |
| SCP-999 | ProfSnider | CC BY-SA 3.0 | página própria, câmera, alerta |
| SCP-426 | Flah | CC BY-SA 3.0 | bancada |
| SCP-4749 | Connor MacWarren | CC BY-SA 3.0 | balcão de entrada; frase própria |
| SCP-3925 | ModernMajorGeneral | CC BY-SA 3.0 | balcão de entrada; formulário próprio |
| SCP-005 | Unknown Author (autoria desconhecida na wiki) | CC BY-SA 3.0 | bancada |
| SCP-500 | snorlison | CC BY-SA 3.0 | bancada |
| Lista de fichas (`public/data/files.json`): títulos, classes, etiquetas, datas e ligações | SCP Wiki, via scp-data (repositório sem arquivo de licença; dados da wiki) e listas de séries da wiki; baixada em 2026-12-23 | CC BY-SA 3.0 | fichário, fichas, quadro, teste de gosto |
| Títulos em português | Filial lusófona, scp-pt-br.wikidot.com; baixados em 2026-12-23 | CC BY-SA 3.0 | fichário e fichas |
| Autoria | página attribution-metadata da SCP Wiki; na falta dela, quem publicou a página | CC BY-SA 3.0 | créditos das fichas |
| Marcos da história da wiki | history-of-the-universe (partes 1 a 3), contest-archive e news, SCP Wiki; artigos SCP Foundation, SCP-173, There Is No Antimemetics Division e SCP: Secret Laboratory, Wikipédia; lidos em 2026-12-23 | CC BY-SA 3.0 e CC BY-SA 4.0 | fatos reescritos em “Em que ano você parou?” e nos avistamentos |
| SCP-087 | Zaeyde | CC BY-SA 3.0 | resumo, página e fita; escada, rosto e sons próprios |
| SCP-055 | qntm e CptBellman | CC BY-SA 3.0 | resumo, página e fita; trechos que somem são próprios |
| SCP-426 | Flah | CC BY-SA 3.0 | resumo, página e fita; torradas próprias |
| SCP-096 | Dr Dan | CC BY-SA 3.0 | resumo, página e fita; desenho próprio |
| SCP-079 | autor desconhecido | CC BY-SA 3.0 | resumo, página e fita; falas próprias |
| SCP-2521 | LurkD | CC BY-SA 3.0 | página e fita; pictogramas próprios, nenhuma imagem do original |
| SCP-294 | Arcibi | CC BY-SA 3.0 | resumo, página e fita; lista e desenhos próprios |
| SCP-1171 | DrEverettMann | CC BY-SA 3.0 | resumo, página e fita; falas e desenhos próprios |
| SCP-3008 | Mortos | CC BY-SA 3.0 | resumo, página e fita; loja, mapa e móveis próprios, sem marca real |
| SCP-2317 | DrClef | CC BY-SA 3.0 | resumo, página e fita; desenho e notas próprios |
| Lista de instalações | vários, SCP Wiki | CC BY-SA 3.0 | nomes, lugares e funções dos 27 Sites, em resumo próprio |
| Lista de forças-tarefa | vários, SCP Wiki | CC BY-SA 3.0 | nomes e especialidades de 20 equipes; chamadas e relatórios próprios |
| Dossiê do Site-43 | HarryBlank | CC BY-SA 3.0 | seções e contexto do corte; planta e desenhos próprios |
| SCP-5056, 5243, 5382, 5494, 5520, 5616 | HarryBlank | CC BY-SA 3.0 | uma frase própria cada, no corte do Site-43 |
| SCP-5488 | nickthebrick1 e HarryBlank | CC BY-SA 3.0 | uma frase própria no corte |
| SCP-6122 | Nickthebrick1 | CC BY-SA 3.0 | uma frase própria no corte |
| SCP-5428 | AWeirdBird | CC BY-SA 3.0 | uma frase própria no corte |
| SCP-6301 | GremlinGroup, Grigori Karpin e LORDXVNV | CC BY-SA 3.0 | uma frase própria no corte |
| NIGHTFALL (página do cânone) | MoreMuffins | CC BY-SA 3.0 | premissa em resumo próprio, no seletor de realidade |
| Broken Masquerade (página do cânone) | DrEverettMann e Cyantreuse | CC BY-SA 3.0 | premissa em resumo próprio, no seletor de realidade |
| Ad Astra Per Aspera (página do cânone) | NatVoltaic | CC BY-SA 3.0 | premissa em resumo próprio, no seletor de realidade |
| Groups of Interest | vários, SCP Wiki | CC BY-SA 3.0 | nomes e modo de agir de dez grupos; objeto e textos próprios |
| A Second Chance At Today | Gabriel Jade | CC BY-SA 3.0 | resumo próprio em Documentos apreendidos |
| Adoption Poster: Bonzo! | DrGooday | CC BY-SA 3.0 | resumo e desenho próprios em Documentos apreendidos |
| UIU Location Dossier: "Site 19" | ubergoober | CC BY-SA 3.0 | resumo próprio em Documentos apreendidos |
| Grant request for a replacement keyboard… | Weryllium | CC BY-SA 3.0 | resumo próprio em Documentos apreendidos |
| The Living Head | Crayne | CC BY-SA 3.0 | resumo e desenho próprios em Documentos apreendidos |
| Project Proposal 1994-357: "A Still Life" | Toa_Vine | CC BY-SA 3.0 | resumo próprio em Documentos apreendidos |
| Ambrose Vienna: An Out-of-Mind Experience | Croquembouche | CC BY-SA 3.0 | resumo próprio em Documentos apreendidos |
| Your New Alpha Series Anderson Ancestor! | realsquirrel | CC BY-SA 3.0 | resumo e desenho próprios em Documentos apreendidos |
| KTE-0154-Blackwood-Gorgon | SynthPanda_ | CC BY-SA 3.0 | resumo e desenho próprios em Documentos apreendidos |
| SCP-173, 087, 999, 079 | autores já registrados acima | CC BY-SA 3.0 | fatos em resumo próprio, ao lado de relatos criados pelo SCPVerse |
| Bees | Akumeoy | CC BY-SA 3.0 | página própria (`/tale/bees`) |
| There Is No Antimemetics Division, os 16 contos: We Need To Talk About Fifty-Five; Introductory Antimemetics; Unforgettable, That's What You Are; CASE COLOURLESS GREEN; Your Last First Day; Where Have You Been All My Life; Fresh Hell; Ojai; Immemorial; CASE HATE RED; Ará Orún; Unthreaded; Wild Light; Blood/Brain; Tombstone; Champions Of Nothing | qntm | CC BY-SA 3.0 | texto original inteiro, em inglês, em `/tale/antimemetics/<slug>`. Vem só das páginas da wiki (`tools/build-tale.py`) e é conferido palavra por palavra por `tools/check/tale-text.cjs`. Nada do livro publicado depois entra aqui |
| Log of Anomalous Items | carriontrooper, DrBerggren, LongWalkHome, deku_link, SnakeoilSage, The_Direful_Spring, Tagliafierro, Jack Ike, Taffeta, SansTSkele | CC BY-SA 3.0 | objetos de `/depot` |
| Os demais artigos com página no site | o autor de cada um, em `src/data/scps.ts` (páginas com jogo) e no próprio `src/views/read/rNNN.ts` (páginas de ler) | CC BY-SA 3.0 | resumo e página próprios |

## O que NÃO entra

- A foto da escultura *Untitled 2004*, de Izumi Kato: protegida, fora da CC BY-SA. A arte do SCP-173 aqui é desenhada por nós em código.
- `logo_250.png` (logo clássico, Far2 & aelanna): usamos a versão SVG derivada dele; o PNG não entra, mas os autores aparecem no crédito do SVG.
- O ícone `critical-icon.svg` original traz uma tag `<script>` vazia. O original fica guardado fora da pasta servida; a cópia do site sai sem ela.
- Não trazidos (endereço fora dos liberados; o dono pode liberar): `MC&D.svg`, `AR.svg` e `prometheus.svg`, hospedados no servidor do ramo japonês (scp-jp-storage), e `mtf.png` (ícone de força-tarefa), do ramo russo (scpfoundation.net). Os grupos maiores (GOC, Mão da Serpente e outros) só existem em PNG na galeria e ficaram de fora porque o plano pede SVG.
- Posições dos Sites no globo: a wiki não dá coordenadas. Toda posição no mapa é escolha do SCPVerse e aparece marcada como tal.
