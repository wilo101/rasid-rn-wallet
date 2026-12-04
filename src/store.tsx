import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {Provider as ReduxProvider, useSelector} from 'react-redux';
import {qrPaid, balance, clampLimit, hhmm, iso, State, Tx, validateOutgoing, validateTopup} from './logic';
import {makeStore} from './redux';
import {PaymentGateway, TestGateway} from './gateway';
import {openNativeDb, sqliteStorage} from './db';

export const KEY = 'rasid.v1';
type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};
type Result = {ok: true; tx: Tx} | {ok: false; error: string};
type Ctx = {
  state: State; now: Date; ready: boolean; gatewayLabel: string;
  send: (contactName: string, amt: number) => Result;
  addMoney: (methodName: string, amt: number) => Promise<Result>;
  payBill: (billerName: string, amt: number) => Result;
  payQr: (merchant: string, amt: number, ref: string) => Result;
  toggleHide: () => void; toggleFrozen: () => void; setLimit: (v: number) => void; reset: () => void;
};
const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

let defaultStorage: Storage | null = null;
const getDefaultStorage = (): Storage => {
  if (!defaultStorage) {
    try { defaultStorage = sqliteStorage(openNativeDb(), AsyncStorage as unknown as Storage); }
    catch { defaultStorage = AsyncStorage as unknown as Storage; }
  }
  return defaultStorage;
};

export function Provider({children, clock, storage, gateway}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; gateway?: PaymentGateway}) {
  const clockRef = useRef(clock ?? (() => new Date()));
  const gw = useRef<PaymentGateway>(gateway ?? new TestGateway());
  const rs = useMemo(() => makeStore(clockRef.current()), []);
  return (
    <ReduxProvider store={rs.store}>
      <Inner rs={rs} clockRef={clockRef} gw={gw.current} storage={storage}>{children}</Inner>
    </ReduxProvider>
  );
}

function Inner({children, rs, clockRef, gw, storage}: {children: React.ReactNode; rs: ReturnType<typeof makeStore>; clockRef: React.MutableRefObject<() => Date>; gw: PaymentGateway; storage?: Storage}) {
  const store = useMemo(() => storage ?? getDefaultStorage(), [storage]);
  const state = useSelector((x: {app: State}) => x.app);
  const [ready, setReady] = useState(false);
  const get = useCallback(() => rs.store.getState().app, [rs]);
  const persist = useCallback(() => { store.setItem(KEY, JSON.stringify(get())).catch(() => {}); }, [store, get]);
  const commit = useCallback((a: Parameters<typeof rs.store.dispatch>[0]) => { rs.store.dispatch(a); persist(); }, [rs, persist]);
  useEffect(() => {
    let live = true;
    store.getItem(KEY).then(raw => {
      if (!live) return;
      if (raw) {
        try {
          const p = JSON.parse(raw) as State;
          if (p && Array.isArray(p.txs) && typeof p.opening === 'number') rs.store.dispatch(rs.actions.hydrate(p));
        } catch {}
      }
      setReady(true);
    }).catch(() => setReady(true));
    return () => { live = false; };
  }, [store, rs]);
  const now = clockRef.current();
  const record = useCallback((kind: Tx['kind'], title: string, sub: string, signed: number, out: boolean): Result => {
    const cur = get();
    const n = clockRef.current();
    const err = out ? validateOutgoing(cur, -signed, n) : validateTopup(signed);
    if (err) return {ok: false, error: err};
    const tx: Tx = {id: `t${cur.seq}`, kind, title, sub, amountMinor: signed, date: iso(n), time: hhmm(n)};
    commit(rs.actions.addTx(tx));
    return {ok: true, tx};
  }, [commit, get, rs, clockRef]);
  const value = useMemo<Ctx>(() => ({
    state, now, ready, gatewayLabel: gw.label,
    send: (name, amt) => record('send', name, 'Sent', -amt, true),
    addMoney: async (name, amt) => {
      const err = validateTopup(amt);
      if (err) return {ok: false, error: err};
      const r = await gw.charge({amountMinor: amt, methodId: name, idempotencyKey: `topup-${get().seq}-${amt}`});
      if (!r.ok) return {ok: false, error: r.message};
      return record('topup', name, 'Added money · ' + r.ref, amt, false);
    },
    payBill: (name, amt) => record('bill', name, 'Bill', -amt, true),
    payQr: (m, amt, ref) => (qrPaid(get(), ref) ? {ok: false, error: 'This QR reference was already paid.'} : record('send', m, 'QR payment · ' + ref, -amt, true)),
    toggleHide: () => commit(rs.actions.toggleHide()),
    toggleFrozen: () => commit(rs.actions.toggleFrozen()),
    setLimit: v => commit(rs.actions.setLimit(clampLimit(v))),
    reset: () => { const seed = makeStore(clockRef.current()).store.getState().app; commit(rs.actions.reset(seed)); },
  }), [state, now, ready, record, commit, get, gw, rs, clockRef]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
export {balance};
