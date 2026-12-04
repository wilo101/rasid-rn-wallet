// SQLite persistence. State is stored in real tables (tx, meta). The Storage shape matches AsyncStorage
// so the Provider and tests can swap it. Import of the native module is lazy so Jest can inject a Node SQLite.
export type SqlDb = {run(sql: string, params?: (string | number | null)[]): void; all(sql: string, params?: (string | number | null)[]): Record<string, any>[]};
export type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};

export function openNativeDb(): SqlDb {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const {open} = require('@op-engineering/op-sqlite');
  const db = open({name: 'rasid.db'});
  return {
    run: (sql, p) => { db.executeSync(sql, p); },
    all: (sql, p) => (db.executeSync(sql, p).rows ?? []) as Record<string, any>[],
  };
}

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS tx (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, sub TEXT NOT NULL, amount_minor INTEGER NOT NULL, date TEXT NOT NULL, time TEXT NOT NULL, sample INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
];

export function sqliteStorage(db: SqlDb, legacy?: Storage): Storage {
  SCHEMA.forEach(s => db.run(s));
  return {
    async getItem(key) {
      const meta = db.all('SELECT k, v FROM meta');
      if (meta.length === 0) return legacy ? legacy.getItem(key) : null; // one-time read of the old AsyncStorage snapshot
      const m: Record<string, string> = {};
      meta.forEach(r => { m[r.k] = String(r.v); });
      const txs = db.all('SELECT id, kind, title, sub, amount_minor, date, time, sample FROM tx ORDER BY pos').map(r => {
        const t: any = {id: r.id, kind: r.kind, title: r.title, sub: r.sub, amountMinor: Number(r.amount_minor), date: r.date, time: r.time};
        if (Number(r.sample)) t.sample = true;
        return t;
      });
      return JSON.stringify({opening: Number(m.opening), hide: m.hide === '1', frozen: m.frozen === '1', limitMinor: Number(m.limitMinor), seq: Number(m.seq), txs});
    },
    async setItem(_key, value) {
      const s = JSON.parse(value);
      db.run('BEGIN');
      try {
        db.run('DELETE FROM tx'); db.run('DELETE FROM meta');
        s.txs.forEach((t: any, i: number) => db.run('INSERT INTO tx (pos,id,kind,title,sub,amount_minor,date,time,sample) VALUES (?,?,?,?,?,?,?,?,?)', [i, t.id, t.kind, t.title, t.sub, t.amountMinor, t.date, t.time, t.sample ? 1 : 0]));
        const kv: [string, string][] = [['opening', String(s.opening)], ['hide', s.hide ? '1' : '0'], ['frozen', s.frozen ? '1' : '0'], ['limitMinor', String(s.limitMinor)], ['seq', String(s.seq)]];
        kv.forEach(([k, v]) => db.run('INSERT INTO meta (k,v) VALUES (?,?)', [k, v]));
        db.run('COMMIT');
      } catch (e) { db.run('ROLLBACK'); throw e; }
    },
  };
}
