import {DatabaseSync} from 'node:sqlite';
import {sqliteStorage, SqlDb} from '../src/db';
import {TestGateway} from '../src/gateway';
import {makeStore} from '../src/redux';
import {seedState} from '../src/seed';

const NOW = new Date(2026, 10, 28, 20, 0);
const nodeDb = (): SqlDb => {
  const d = new DatabaseSync(':memory:');
  return {
    run: (sql, p = []) => { d.prepare(sql).run(...p); },
    all: (sql, p = []) => d.prepare(sql).all(...p) as any[],
  };
};

test('sqlite storage round-trips the full state through real tables', async () => {
  const db = nodeDb();
  const st = sqliteStorage(db);
  expect(await st.getItem('k')).toBeNull();
  const s = seedState(NOW);
  await st.setItem('k', JSON.stringify(s));
  expect(db.all('SELECT count(*) AS n FROM tx')[0].n).toBe(s.txs.length);
  expect(JSON.parse((await st.getItem('k'))!)).toEqual(JSON.parse(JSON.stringify(s)));
});
test('sqlite storage keeps only the latest snapshot and the change is visible by SQL', async () => {
  const db = nodeDb();
  const st = sqliteStorage(db);
  const s = seedState(NOW);
  await st.setItem('k', JSON.stringify(s));
  await st.setItem('k', JSON.stringify({...s, txs: s.txs.slice(0, 2), frozen: true}));
  expect(db.all('SELECT count(*) AS n FROM tx')[0].n).toBe(2);
  expect(db.all("SELECT v FROM meta WHERE k='frozen'")[0].v).toBe('1');
});
test('sqlite storage reads the old AsyncStorage snapshot once when the database is empty', async () => {
  const legacy = {getItem: async () => '{"legacy":true}', setItem: async () => {}};
  expect(await sqliteStorage(nodeDb(), legacy).getItem('k')).toBe('{"legacy":true}');
});
test('a failed write rolls back and leaves the previous snapshot', async () => {
  const db = nodeDb();
  const st = sqliteStorage(db);
  const s = seedState(NOW);
  await st.setItem('k', JSON.stringify(s));
  await expect(st.setItem('k', JSON.stringify({...s, txs: [{id: 'x'}]}))).rejects.toBeTruthy();
  expect(db.all('SELECT count(*) AS n FROM tx')[0].n).toBe(s.txs.length);
});
test('test gateway: approves, declines .13, enforces the limit, and is idempotent', async () => {
  const g = new TestGateway();
  const a = await g.charge({amountMinor: 2500, methodId: 'm1', idempotencyKey: 'a'});
  expect(a).toEqual({ok: true, ref: 'test_a'});
  expect(await g.charge({amountMinor: 1313, methodId: 'm1', idempotencyKey: 'b'})).toMatchObject({ok: false, code: 'declined'});
  expect(await g.charge({amountMinor: 600000, methodId: 'm1', idempotencyKey: 'c'})).toMatchObject({ok: false, code: 'limit'});
  expect(await g.charge({amountMinor: 999, methodId: 'm1', idempotencyKey: 'a'})).toEqual(a);
  expect(g.mode).toBe('test');
});
test('redux slice: addTx, toggles, limit and reset', () => {
  const {store, actions} = makeStore(NOW);
  const n = store.getState().app.txs.length;
  store.dispatch(actions.addTx({id: 't9', kind: 'bill', title: 'x', sub: 'y', amountMinor: -100, date: '2026-11-28', time: '20:00'}));
  expect(store.getState().app.txs.length).toBe(n + 1);
  store.dispatch(actions.toggleFrozen());
  expect(store.getState().app.frozen).toBe(true);
  store.dispatch(actions.setLimit(123400));
  expect(store.getState().app.limitMinor).toBe(123400);
  store.dispatch(actions.reset(seedState(NOW)));
  expect(store.getState().app.txs.length).toBe(n);
});
