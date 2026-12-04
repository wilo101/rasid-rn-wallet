import React from 'react';
import {createRoot} from 'react-dom/client';
import {View} from 'react-native';
import {Shell} from '../App';
import {Provider} from '../src/store';
import {seedState} from '../src/seed';

const NOW = new Date(2026, 10, 28, 20, 0);
const q = new URLSearchParams(location.search);
const route = (q.get('r') || 'home').split(',').map(x => {
  const [n, p] = x.split(':');
  return {n, p: p};
});
const s = seedState(NOW);
if (q.get('hide')) s.hide = true;
if (q.get('frozen')) s.frozen = true;
const mem: Record<string, string> = {'rasid.v1': JSON.stringify(s)};
const storage = {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
createRoot(document.getElementById('root')!).render(
  <View style={{width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#EDF1F7'}}>
    <Provider clock={() => NOW} storage={storage}>
      <Shell initial={route} />
    </Provider>
  </View>,
);
