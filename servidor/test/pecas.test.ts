import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { LocalD1, migrations } from './d1.ts'

test('the migrations can run twice, and have nothing the panel could trip on', () => {
  const d = new LocalD1()
  for (const sql of migrations()) {
    d.db.exec(sql)
    assert.ok(!sql.includes('--') && !/TRIGGER/i.test(sql))
  }
})

test('the stand-in is as strict as D1', async () => {
  const d = new LocalD1()
  assert.throws(() => d.prepare('SELECT ?').bind(undefined as never), /D1_TYPE_ERROR/)
  await assert.rejects(d.batch([d.prepare('INSERT INTO limits VALUES (?, 1, 1)').bind('a'), d.prepare('INSERT INTO limits VALUES (?, 1, 1)').bind('a')]))
  assert.equal(d.all('SELECT * FROM limits').length, 0)
  assert.throws(() => d.db.exec("INSERT INTO sessions VALUES ('h', 'nobody', 1)"), /FOREIGN KEY/)
})

test('the model of wrangler.jsonc points at files that exist, and holds no secret', () => {
  // in the public repository the file has already moved to the root
  const at = ['../wrangler.jsonc', '../../wrangler.jsonc'].map((p) => new URL(p, import.meta.url)).find((p) => existsSync(p))!
  const raw = readFileSync(at, 'utf8')
  const read = (s: string) => JSON.parse(s.replace(/^\s*\/\/.*$/gm, ''))
  // step 2: only the site. No code, no database, nothing on a clock
  const first = read(raw)
  assert.deepEqual(Object.keys(first).sort(), ['$schema', 'assets', 'compatibility_date', 'name', 'preview_urls', 'workers_dev'])
  assert.equal(first.assets.run_worker_first, undefined)
  // step 5: the lines after the mark, with their first // taken off, are the rest of the same file
  const [head, tail] = raw.split(/^.*ETAPA 5, .*$/m)
  const later = tail.split('\n').slice(2).map((l) => l.replace(/^ {2}\/\/ /, '  ')).join('\n')
  const cfg = read(`${head.trimEnd()},\n${later}`)
  // written for the root of the public repository, where servidor/ is one step down
  for (const p of [cfg.main, cfg.d1_databases[0].migrations_dir]) assert.ok(existsSync(new URL(`../../${p}`, import.meta.url)), p)
  assert.deepEqual(cfg.assets.run_worker_first, ['/api/*'])
  assert.equal(cfg.vars, undefined)
  const vars = readFileSync(new URL('../.dev.vars.example', import.meta.url), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'))
  for (const l of vars) assert.match(l.trim(), /^[A-Z_]+=$/)
  const env = readFileSync(new URL('../src/types.ts', import.meta.url), 'utf8')
  for (const l of vars) assert.ok(env.includes(`${l.trim().slice(0, -1)}?: string`), l)
})
