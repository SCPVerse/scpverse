// A stand-in for D1 over node:sqlite, as strict as the real one where it matters: undefined is refused, booleans turn
// into numbers, a wrong count of values is refused, and a batch is one transaction.
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import type { Database, Result, Statement, Value } from '../src/types.ts'

const dir = new URL('../migrations/', import.meta.url)
export const migrations = (): string[] => readdirSync(dir).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(new URL(f, dir), 'utf8'))

class Stmt implements Statement {
  db: DatabaseSync
  sql: string
  args: SQLInputValue[] = []
  home: LocalD1
  constructor(home: LocalD1, sql: string) {
    this.home = home
    this.db = home.db
    this.sql = sql
  }
  bind(...values: Value[]): Statement {
    const s = new Stmt(this.home, this.sql)
    if (values.length > 100) throw new Error('D1_ERROR: too many SQL variables')
    s.args = values.map((v: unknown) => {
      if (v === undefined || typeof v === 'bigint') throw new Error(`D1_TYPE_ERROR: Type '${typeof v}' not supported for value '${v}'`)
      if (typeof v === 'boolean') return v ? 1 : 0
      if (typeof v === 'string' && v.length > 2_000_000) throw new Error('D1_ERROR: string or blob too big')
      return v as SQLInputValue
    })
    return s
  }
  one<T>(): Result<T> {
    this.home.trips++
    return this.now<T>()
  }
  now<T>(): Result<T> {
    // node:sqlite fills what is missing with NULL without a word; D1 refuses
    const marks = this.sql.replace(/'[^']*'/g, '').match(/\?\d*/g) ?? []
    const want = marks.reduce((n, m) => Math.max(m === '?' ? n + 1 : Number(m.slice(1)), n), 0)
    if (want !== this.args.length) throw new Error(`D1_ERROR: Wrong number of parameter bindings for SQL query: ${this.sql}`)
    const p = this.db.prepare(this.sql)
    const before = (this.db.prepare('SELECT total_changes() AS n').get() as { n: number }).n
    const results = p.all(...this.args).map((r) => ({ ...r })) as T[]
    const after = (this.db.prepare('SELECT total_changes() AS n').get() as { n: number }).n
    return { success: true, results, meta: { changes: after - before } }
  }
  async first<T>(): Promise<T | null> {
    return this.one<T>().results[0] ?? null
  }
  async run(): Promise<Result<unknown>> {
    return this.one()
  }
  async all<T>(): Promise<Result<T>> {
    return this.one<T>()
  }
}

export class LocalD1 implements Database {
  db = new DatabaseSync(':memory:')
  /** Set to make every write fail, as when the free quota of the day is over. */
  down = false
  /** How many times the database was spoken to. A batch is one, as Cloudflare counts it. */
  trips = 0
  constructor() {
    for (const sql of migrations()) this.db.exec(sql)
  }
  prepare(sql: string): Statement {
    if (this.down) throw new Error('D1_ERROR: quota')
    return new Stmt(this, sql)
  }
  async batch(list: Statement[]): Promise<Result<unknown>[]> {
    this.trips++
    this.db.exec('BEGIN')
    try {
      const out = list.map((s) => (s as Stmt).now())
      this.db.exec('COMMIT')
      return out
    } catch (e) {
      this.db.exec('ROLLBACK')
      throw e
    }
  }
  all(sql: string, ...a: SQLInputValue[]): Record<string, unknown>[] {
    return this.db.prepare(sql).all(...a).map((r) => ({ ...r }))
  }
}
