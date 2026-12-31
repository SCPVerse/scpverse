// Credits and licences: an index panel in the monitor's world.
import './credits.css'
import { onLang, t, applyI18n, getLang, fill } from '../../i18n'
import { topbar, bindTopbar } from '../../ui/topbar'
import { setScene } from '../../audio/sound'
import { icons } from '../../ui/icons'
import type { View } from '../../router'
import { galleryUrl, insignias } from '../../data/insignias'
import { authorIn, scps, wikiUrl } from '../../data/scps'
import { SOUND_CREDITS } from '../../data/sound-credits'
import index from '../../tales/antimemetics/index.json'

const stories = Object.values(index).map((s) => s.title)

const ext = (href: string, label: string) =>
  `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only">${t().common.newTab}</span>${icons.external}</a>`

export function creditsView(): View {
  const root = document.createElement('div')
  root.className = 'cred-page'

  const render = () => {
    const c = t().credits
    const u = c.uses
    const row = (name: string, use: string, lic: string, src: string) =>
      `<tr><th scope="row">${name}</th><td data-label="${c.colUse}">${use}</td><td data-label="${c.colLicence}">${lic}</td><td data-label="${c.colSource}">${src}</td></tr>`
    const head = `<thead><tr><th scope="col">${c.colName}</th><th scope="col">${c.colUse}</th><th scope="col">${c.colLicence}</th><th scope="col">${c.colSource}</th></tr></thead>`
    root.innerHTML = `
      ${topbar('none')}
      <main id="main" tabindex="-1" class="cred">
        <article class="panel cred-panel">
          <header class="cred-h">
            <h1>${c.heading}</h1>
            <p class="cred-intro">${c.intro}</p>
          </header>

          <section aria-labelledby="c-lib">
            <h2 id="c-lib">${c.libraries}</h2>
            <div class="tbl"><table>${head}<tbody>
              ${row('cobe 2.2.1', u.cobe, 'MIT', ext('https://github.com/shuding/cobe', 'GitHub'))}
              ${row('GSAP 3.15.1', u.gsap, c.gsapLicence, ext('https://gsap.com/standard-license', 'gsap.com'))}
              ${row('Lenis 1.3.31', u.lenis, 'MIT', ext('https://github.com/darkroomengineering/lenis', 'GitHub'))}
              ${row('three.js 0.188.0', u.three, 'MIT', ext('https://github.com/mrdoob/three.js', 'GitHub'))}
              ${row('MediaPipe Tasks Vision 1.4.0', u.mediapipe, 'Apache-2.0', ext('https://github.com/google-ai-edge/mediapipe', 'GitHub'))}
              ${row('MediaPipe Face Landmarker (float16)', u.faceModel, 'Apache-2.0', ext('https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker', 'Google AI Edge'))}
              ${row('Vite 7.3.8', u.vite, 'MIT', ext('https://github.com/vitejs/vite', 'GitHub'))}
              ${row('TypeScript 5.9.3', u.typescript, 'Apache-2.0', ext('https://github.com/microsoft/TypeScript', 'GitHub'))}
            </tbody></table></div>
          </section>

          <section aria-labelledby="c-font">
            <h2 id="c-font">${c.fonts}</h2>
            <div class="tbl"><table>${head}<tbody>
              ${row('Sofia Sans', u.sofia, c.ofl, ext('https://fonts.google.com/specimen/Sofia+Sans', 'Google Fonts'))}
              ${row('Sofia Sans Extra Condensed', u.sofiaCond, c.ofl, ext('https://fonts.google.com/specimen/Sofia+Sans+Extra+Condensed', 'Google Fonts'))}
              ${row('Martian Mono', u.martian, c.ofl, ext('https://fonts.google.com/specimen/Martian+Mono', 'Google Fonts'))}
              ${row('Big Shoulders Stencil', u.bigShoulders, c.ofl, ext('https://fonts.google.com/specimen/Big+Shoulders+Stencil', 'Google Fonts'))}
              ${row('Archivo', u.archivo, c.ofl, ext('https://fonts.google.com/specimen/Archivo', 'Google Fonts'))}
              ${row('Courier Prime', u.courier, c.ofl, ext('https://fonts.google.com/specimen/Courier+Prime', 'Google Fonts'))}
              ${row('Fredoka', u.fredoka, c.ofl, ext('https://fontsource.org/fonts/fredoka', 'Fontsource'))}
              ${row('Patrick Hand', u.patrick, c.ofl, ext('https://fontsource.org/fonts/patrick-hand', 'Fontsource'))}
              ${row('Comic Neue', u.comic, c.ofl, ext('https://fontsource.org/fonts/comic-neue', 'Fontsource'))}
              ${row('Fondamento', u.fondamento, c.ofl, ext('https://fontsource.org/fonts/fondamento', 'Fontsource'))}
              ${row('Caveat', u.caveat, c.ofl, ext('https://fontsource.org/fonts/caveat', 'Fontsource'))}
              ${row('EB Garamond', u.garamond, c.ofl, ext('https://fontsource.org/fonts/eb-garamond', 'Fontsource'))}
            </tbody></table></div>
          </section>

          <section aria-labelledby="c-snd">
            <h2 id="c-snd">${c.sounds}</h2>
            <div class="tbl"><table>${head}<tbody>
              ${row('UI Audio, Kenney', u.kenney, c.cc0, ext('https://kenney.nl/assets/ui-audio', 'kenney.nl'))}
              ${SOUND_CREDITS.map((x) => row(`${x.name} ${c.by} ${x.author}`, x.use[getLang()], x.licence, ext(x.url, new URL(x.url).hostname))).join('')}
              ${row(c.voices, u.voices, c.ccbysa, 'SCPVerse')}
              ${row('SCPVerse', u.synth, c.ours, '—')}
            </tbody></table></div>
          </section>

          <section aria-labelledby="c-wiki">
            <h2 id="c-wiki">${c.wiki}</h2>
            <div class="tbl"><table>${head}<tbody>
              ${row(`“SCP-173” ${c.by} Moto42`, u.scp173, c.ccbysa, ext('https://scp-wiki.wikidot.com/scp-173', 'scp-wiki.wikidot.com'))}
              ${row(`“Instalações Seguras” (SCP-PT-BR)`, u.lus, c.ccbysa, ext('https://scp-pt-br.wikidot.com/instalacoes-seguras', 'scp-pt-br.wikidot.com'))}
              ${scps.filter((s) => s.id !== '173').map((s) => row(`“SCP-${s.id}” ${c.by} ${authorIn(s.author, getLang())}`, s.route ? u.page : u.hook, c.ccbysa, ext(wikiUrl(s), 'scp-wiki.wikidot.com'))).join('')}
              ${row(`“There Is No Antimemetics Division” ${c.by} qntm: “${stories.join('”, “')}”`, getLang() === 'en' ? 'The text whole and untouched, in our reader' : 'O texto inteiro e intocado, em inglês, no nosso leitor', c.ccbysa, ext('https://scp-wiki.wikidot.com/antimemetics-division-hub', 'scp-wiki.wikidot.com'))}
              ${row(`“Bees” ${c.by} Akumeoy`, u.page, c.ccbysa, ext('https://scp-wiki.wikidot.com/bees', 'scp-wiki.wikidot.com'))}
              ${row(`“Log of Anomalous Items” ${c.by} carriontrooper, DrBerggren, LongWalkHome, deku_link, SnakeoilSage, The_Direful_Spring, Tagliafierro, Jack Ike, Taffeta, SansTSkele`, u.page, c.ccbysa, ext('https://scp-wiki.wikidot.com/log-of-anomalous-items', 'scp-wiki.wikidot.com'))}
              ${row('SCP Wiki', u.wikiGeneral, c.ccbysa, ext('https://scp-wiki.wikidot.com/licensing-guide', 'scp-wiki.wikidot.com'))}
            </tbody></table></div>
            <p class="cred-p">${c.ourText} ${ext('https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 3.0')}</p>
            <p class="cred-p">${c.placement}</p>
          </section>

          <section aria-labelledby="c-art">
            <h2 id="c-art">${c.art}</h2>
            <p class="cred-p">${c.artIntro}</p>
            <div class="tbl"><table class="art-t"><thead><tr><th scope="col">${c.colName}</th><th scope="col">${c.colAuthor}</th><th scope="col">${c.colLicence}</th><th scope="col">${c.colSource}</th></tr></thead><tbody>
              ${insignias
                .map(
                  (i) => `<tr><th scope="row"><span class="art-n"><span class="art-ic"><img src="${galleryUrl(i, true)}" alt="" loading="lazy" decoding="async" width="40" height="40" /></span><span>${i.name}<small>${c.groups[i.group]}</small></span></span></th>
                  <td data-label="${c.colAuthor}">${i.author}${i.derivedFrom ? `<small>${fill(c.derivedFrom, { file: i.derivedFrom.file, author: i.derivedFrom.author })}</small>` : ''}</td>
                  <td data-label="${c.colLicence}">${i.licence}<small>${i.changes === 'recoloured' ? c.modified : i.changes === 'cleaned' ? c.cleaned : i.changes === 'smaller' ? c.smaller : c.unchanged} · ${i.basis === 'licenceBox' ? c.basisLicenceBox : i.basis === 'pageCredit' ? c.basisPage : c.basisAcs}</small></td>
                  <td data-label="${c.colSource}">${ext(i.page, c.page)} · ${ext(i.fileUrl, c.file)}</td></tr>`,
                )
                .join('')}
            </tbody></table></div>
            <p class="cred-p">${c.acsThanks}</p>
            <p class="cred-p"><a href="/archive">${t().archive.heading}</a></p>
          </section>

          <section aria-labelledby="c-not">
            <h2 id="c-not">${c.notUsed}</h2>
            <ul class="not">${c.notUsedItems.map((i) => `<li>${i}</li>`).join('')}</ul>
          </section>

          <footer class="cred-f">
            <a class="btn btn-quiet" href="/">${icons.back}<span>${t().common.backToMonitor}</span></a>
          </footer>
        </article>
      </main>`
    applyI18n(root)
  }

  let offLang = () => {}
  let offTop = () => {}
  return {
    el: root,
    title: () => t().meta.titleCredits,
    mount() {
      render()
      offTop = bindTopbar(root)
      offLang = onLang(() => {
        offTop()
        render()
        offTop = bindTopbar(root)
        root.querySelector<HTMLElement>(`.lang-b[data-lang="${getLang()}"]`)?.focus()
      })
      setScene('credits')
    },
    unmount() {
      offLang()
      offTop()
    },
  }
}
