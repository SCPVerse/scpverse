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
  const cfg = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, ''))
  assert.match(cfg.d1_databases[0].database_id, /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/)
  assert.equal(cfg.keep_vars, true)
  assert.equal(cfg.workers_dev, false)
  assert.equal(cfg.triggers.crons.length, 1)
  assert.equal(cfg.observability.logs.invocation_logs, false)
  // written for the root of the public repository, where servidor/ is one step down
  for (const p of [cfg.main, cfg.d1_databases[0].migrations_dir]) assert.ok(existsSync(new URL(`../../${p}`, import.meta.url)), p)
  assert.deepEqual(cfg.assets.run_worker_first, ['/api/*'])
  // a lost file must reach app.ts, which says 404; any other value answers it with a page and a year of cache
  assert.deepEqual([cfg.assets.not_found_handling, cfg.assets.binding], ['none', 'ASSETS'])
  assert.equal(cfg.vars, undefined)
  const vars = readFileSync(new URL('../.dev.vars.example', import.meta.url), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'))
  for (const l of vars) assert.match(l.trim(), /^[A-Z_]+=$/)
  const env = readFileSync(new URL('../src/types.ts', import.meta.url), 'utf8')
  for (const l of vars) assert.ok(env.includes(`${l.trim().slice(0, -1)}?: string`), l)
})
