import assert from 'node:assert/strict'
import { test } from 'node:test'
import { world } from './help.ts'

const shell = { exact: ['/files', '/mine'], under: ['/scp/', '/file/', '/mtf/'], html: '<html><head><title>%TITLE%</title><meta name="description" content="%LINE%" /><link rel="canonical" href="https://scpverse.com/%PATH%" /></head><body></body></html>' }
const files: Record<string, unknown> = { '/data/cards/shell.json': shell, '/data/cards/100.json': { 5000: ['SCP-5000, Por quê? · SCPVerse', 'Uma "roupa" & um diário < 1.'] }, '/data/cards/1.json': { '055': ['SCP-055 · SCPVerse', 'Ninguém lembra $& dele.'] } }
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
    assert.match(r.text, /<title>SCP-5000, Por quê\? · SCPVerse<\/title>/)
    assert.match(r.text, /content="Uma &quot;roupa&quot; &amp; um diário &lt; 1\."/)
    assert.match(r.text, /scpverse\.com\/scp\/5000"/)
    assert.equal(r.h.get('X-Frame-Options'), 'DENY')
    assert.equal(r.h.get('ETag'), null)
    assert.match(r.h.get('Content-Type')!, /text\/html/)
  }
  assert.match((await get('/scp/055')).text, /lembra \$&amp; dele/)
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
