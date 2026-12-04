import {configureStore, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {State, Tx} from './logic';
import {seedState} from './seed';

export const makeSlice = (initial: State) => createSlice({
  name: 'app',
  initialState: initial,
  reducers: {
    hydrate: (_s, a: PayloadAction<State>) => a.payload,
    addTx: (s, a: PayloadAction<Tx>) => { s.txs.push(a.payload); s.seq += 1; },
    toggleHide: s => { s.hide = !s.hide; },
    toggleFrozen: s => { s.frozen = !s.frozen; },
    setLimit: (s, a: PayloadAction<number>) => { s.limitMinor = a.payload; },
    reset: (_s, a: PayloadAction<State>) => a.payload,
  },
});
export function makeStore(now: Date) {
  const slice = makeSlice(seedState(now));
  const store = configureStore({reducer: {app: slice.reducer}, middleware: g => g({serializableCheck: false, immutableCheck: false})});
  return {store, actions: slice.actions};
}
