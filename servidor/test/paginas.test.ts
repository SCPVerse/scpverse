import assert from 'node:assert/strict'
import { test } from 'node:test'
import { world } from './help.ts'

const HOME = { en: ['SCPVerse: step inside', 'A place.'], 'pt-BR': ['SCPVerse: entre', 'Um lugar.'] }
const html = '<html lang="en"><head><title>%TITLE%</title><meta name="description" content="%LINE%" /><meta property="og:locale" content="%HERE%" /><link rel="canonical" href="https://scpverse.com/%AT%" /><link rel="alternate" hreflang="en" href="https://scpverse.com/%PATH%" /><meta property="og:image" content="/%PIC%" /></head><body></body></html>'
const shell = { exact: ['/files', '/mine'], under: ['/scp/', '/file/', '/mtf/'], html, home: HOME, pic: { en: 'og/home.jpg', 'pt-BR': 'og/pt/home.jpg' } }
const files: Record<string, unknown> = {
  '/data/cards/shell.json': shell,
  '/data/cards/pt.json': { '': [...HOME['pt-BR'], 'og/pt/home.jpg', ''], 'scp/173': ['SCP-173, A Escultura · SCPVerse', 'Não pisque.', 'og/pt/scp-173.jpg', 'scp/173'], 'play/173': ['SCP-173, A Escultura · SCPVerse', 'Não pisque.', 'og/pt/scp-173.jpg', 'scp/173'] },
  '/data/cards/100.json': { 5000: ['SCP-5000, Why? · SCPVerse', 'A "suit" & a diary < 1.', 'SCP-5000, Por quê? · SCPVerse', 'Uma "roupa" & um diário < 1.'] },
  '/data/cards/1.json': { '055': ['SCP-055 · SCPVerse', 'Nobody remembers $& it.', 'SCP-055 · SCPVerse', 'Ninguém lembra $& dele.'] },
}
const site = (all = files) => ({ ASSETS: { fetch: async (r: Request) => {
  const p = new URL(r.url).pathname
  if (p === '/') return new Response('front door', { headers: { 'Content-Type': 'text/html' } })
  return p in all ? new Response(JSON.stringify(all[p]), { headers: { 'Content-Type': 'application/json', ETag: '"x"', 'X-Frame-Options': 'DENY' } }) : new Response('Not found', { status: 404 })
} } })
const get = async (path: string, method = 'GET', headers: Record<string, string> = {}, all = files) => {
  const r = await world(site(all) as never).visitor().raw(method, path, { headers })
  return { status: r.status, to: r.headers.get('Location'), h: r.headers, text: await r.text() }
}

test('a file of the index has its own name, line and address, also for a robot that asks for anything', async () => {
  for (const headers of [{ Accept: 'text/html' }, { Accept: '*/*' }]) {
    const r = await get('/scp/5000', 'GET', headers)
    assert.equal(r.status, 200)
    assert.match(r.text, /<title>SCP-5000, Why\? · SCPVerse<\/title>/)
    assert.match(r.text, /content="A &quot;suit&quot; &amp; a diary &lt; 1\."/)
    assert.match(r.text, /scpverse\.com\/scp\/5000"/)
    assert.equal(r.h.get('X-Frame-Options'), 'DENY')
    assert.equal(r.h.get('ETag'), null)
    assert.match(r.h.get('Content-Type')!, /text\/html/)
  }
  assert.match((await get('/scp/055')).text, /remembers \$&amp; it/)
  assert.equal((await get('/scp/5000/')).status, 200)
})
test('every way of writing a number leads to one address', async () => {
  for (const p of ['/scp/55', '/scp/SCP-055', '/scp/scp-55', '/play/55', '/play/055']) {
    const r = await get(`${p}?lang=en`)
    assert.deepEqual([p, r.status, r.to], [p, 301, '/scp/055?lang=en'])
  }
  // the plain file of an SCP with a page of its own still opens, and says where the page is
  const f = await get('/file/055')
  assert.equal(f.status, 200)
  assert.match(f.text, /scpverse\.com\/scp\/055"/)
})
test('an address that is nobody\u2019s says 404, with the site in it', async () => {
  for (const p of ['/scp/9999', '/scp/abc', '/file/77777', '/play/9999', '/anything', '/mtf', '/%E0%A4%A', '/scp']) {
    const r = await get(p)
    assert.deepEqual([p, r.status], [p, 404])
    assert.match(r.text, /<title>SCPVerse<\/title>/)
  }
  for (const p of ['/files', '/mine/', '/mtf/e11']) assert.deepEqual([p, (await get(p)).status], [p, 200])
})
test('a lost file, another method and an older site', async () => {
  for (const p of ['/assets/x.js', '/assets/x', '/capa/9.webp', '/data/short/en/1.json']) assert.equal((await get(p)).text, 'Not found')
  assert.equal((await get('/scp/5000', 'POST')).status, 404)
  const h = await get('/scp/5000', 'HEAD')
  assert.deepEqual([h.status, h.text], [200, ''])
  assert.equal((await get('/scp/5000', 'GET', {}, {})).text, 'front door')
})
test('the plain address is in English, and /pt in front is the same page in Portuguese', async () => {
  const en = await get('/scp/5000'), pt = await get('/pt/scp/5000')
  assert.match(en.text, /<html lang="en">.*content="en_US".*canonical" href="https:\/\/scpverse\.com\/scp\/5000"/)
  assert.match(pt.text, /<html lang="pt-BR">.*<title>SCP-5000, Por quê\? · SCPVerse<\/title>.*content="Uma &quot;roupa&quot;.*content="pt_BR"/)
  assert.match(pt.text, /canonical" href="https:\/\/scpverse\.com\/pt\/scp\/5000".*hreflang="en" href="https:\/\/scpverse\.com\/scp\/5000"/)
  // a page with a file of its own in English, its game, and the front door
  assert.match((await get('/pt/scp/173')).text, /A Escultura.*Não pisque.*\/pt\/scp\/173".*og\/pt\/scp-173\.jpg/)
  assert.match((await get('/pt/play/173')).text, /canonical" href="https:\/\/scpverse\.com\/pt\/scp\/173"/)
  for (const p of ['/pt', '/pt/']) assert.match((await get(p)).text, /<title>SCPVerse: entre<\/title>.*canonical" href="https:\/\/scpverse\.com\/pt\/"/)
  const r = await get('/pt/scp/55')
  assert.deepEqual([r.status, r.to], [301, '/pt/scp/055'])
  assert.deepEqual([(await get('/pt/privacidade')).status, (await get('/pt/privacidade/')).to], [301, '/privacidade/'])
  for (const p of ['/pt/files', '/pt/mtf/e11']) assert.deepEqual([p, (await get(p)).status], [p, 200])
  for (const p of ['/pt/scp/9999', '/pt/scp/abc', '/pt/constructor', '/pt/pt', '/ptx']) assert.deepEqual([p, (await get(p)).status], [p, 404])
  assert.equal((await get('/pt/assets/x.js')).text, 'Not found')
})

test('a story of the wiki in Portuguese says that its address is the one of the wiki, and the shelf of stories keeps its own', async () => {
  const pt = files['/data/cards/pt.json'] as Record<string, unknown>
  const all = { ...files, '/data/cards/pt.json': { ...pt, 'tale/antimemetics': ['Estante', 'Contos.', 'og/pt/t.jpg', 'tale/antimemetics'], 'tale/antimemetics/ojai': ['Ojai, de qntm', 'Um conto.', 'og/pt/t.jpg', 'tale/antimemetics/ojai'] } }
  const one = await get('/pt/tale/antimemetics/ojai', 'GET', {}, all), shelf = await get('/pt/tale/antimemetics', 'GET', {}, all)
  assert.equal(one.status, 200)
  assert.deepEqual(one.text.match(/rel="(?:canonical|alternate)"[^>]*/g), ['rel="canonical" href="https://scp-wiki.wikidot.com/ojai" /'])
  assert.match(one.text, /<title>Ojai, de qntm<\/title>/)
  assert.match(shelf.text, /canonical" href="https:\/\/scpverse\.com\/pt\/tale\/antimemetics"/)
})
