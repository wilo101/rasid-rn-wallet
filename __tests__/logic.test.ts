import {spendByKind, JOURNEYS, amountMinor, amountText, balance, dayLabel, groupByDay, limitLeft, money, monthSpent, pressKey, validateOutgoing, validateTopup, filterTxs, parseQr, SAMPLE_QR, qrPaid, CARD_SAMPLE, dailyBars, checkOtp, upcoming} from '../src/logic';
import {seedState} from '../src/seed';

const NOW = new Date(2026, 10, 28, 20, 0);
const keys = (s: string) => s.split('').reduce((a, k) => pressKey(a, k === 'd' ? 'del' : k), '');

test('keypad builds amounts, caps decimals and length, handles delete and leading dot', () => {
  expect(keys('250')).toBe('250');
  expect(keys('12.567')).toBe('12.56');
  expect(keys('.5')).toBe('0.5');
  expect(keys('007')).toBe('7');
  expect(keys('1.2.3')).toBe('1.23');
  expect(keys('12345678')).toBe('1234567');
  expect(keys('12dd')).toBe('');
  expect(pressKey('', 'x')).toBe('');
});
test('amount parsing and display', () => {
  expect(amountMinor('250.5')).toBe(25050);
  expect(amountMinor('0.05')).toBe(5);
  expect(amountMinor('')).toBe(0);
  expect(amountText('1250.5')).toBe('1,250.5');
  expect(amountText('')).toBe('0.00');
  expect(money(4382540)).toBe('43,825.40');
  expect(money(-1099)).toBe('-10.99');
});
test('seed matches the reference sample values', () => {
  const s = seedState(NOW);
  expect(balance(s)).toBe(4382540);
  expect(limitLeft(s, NOW)).toBe(360000);
  expect(s.txs.slice(0, 3).map(t => t.amountMinor)).toEqual([8089, -1099, -1500]);
});
test('validation: balance, limit, frozen, zero, top-up cap', () => {
  const s = seedState(NOW);
  expect(validateOutgoing(s, 0, NOW)).toMatch(/Enter an amount/);
  expect(validateOutgoing(s, 25000, NOW)).toBeNull();
  expect(validateOutgoing(s, 360001, NOW)).toMatch(/monthly limit/);
  expect(validateOutgoing({...s, limitMinor: 99999999}, 6000000, NOW)).toMatch(/Not enough balance/);
  expect(validateOutgoing({...s, frozen: true}, 100, NOW)).toMatch(/frozen/);
  expect(validateTopup(5000001)).toMatch(/most/);
  expect(validateTopup(100)).toBeNull();
});
test('grouping and month spending', () => {
  const s = seedState(NOW);
  const g = groupByDay(s.txs, NOW);
  expect(g[0].label).toBe('Today');
  expect(g[1].label).toBe('Yesterday');
  expect(dayLabel('2026-11-25', NOW)).toBe('Nov 25');
  expect(monthSpent(s, NOW)).toBe(1099 + 1500 + 25000 + 4500);
  expect(filterTxs(s.txs, 'in').every(t => t.amountMinor > 0)).toBe(true);
});

test('parseQr accepts the sample and exact amounts', () => {
  const r = parseQr(SAMPLE_QR); expect(r).toEqual({ok: true, order: {merchant: 'Sample Cafe', amountMinor: 1250, ref: 'Q1001'}});
  expect(parseQr('RASID-SAMPLE|merchant=A|amount=5|ref=r1')).toMatchObject({ok: true, order: {amountMinor: 500}});
  expect(parseQr('RASID-SAMPLE|merchant=A|amount=0.07|ref=r1')).toMatchObject({ok: true, order: {amountMinor: 7}});
});
test('parseQr rejects malformed, foreign, repeated and unknown input', () => {
  for (const bad of ['', 'hello', 'EVIL|merchant=A|amount=5|ref=r', 'RASID-SAMPLE|merchant=A|amount=5', 'RASID-SAMPLE|merchant=A|amount=0|ref=r', 'RASID-SAMPLE|merchant=A|amount=1.234|ref=r', 'RASID-SAMPLE|merchant=A|amount=-5|ref=r', 'RASID-SAMPLE|merchant=<b>|amount=5|ref=r', 'RASID-SAMPLE|merchant=A|merchant=B|amount=5|ref=r', 'RASID-SAMPLE|merchant=A|amount=5|ref=r|x=1', 'RASID-SAMPLE|merchant=A|amount=5|ref=bad ref', 'RASID-SAMPLE|merchant=A|amount=1234567|ref=r']) expect(parseQr(bad).ok).toBe(false);
});
test('qrPaid and sample card details', () => {
  const s = seedState(new Date(2026, 10, 28)); expect(qrPaid(s, 'Q1001')).toBe(false);
  expect(qrPaid({...s, txs: [...s.txs, {id: 'x', kind: 'send', title: 'A', sub: 'QR payment · Q1001', amountMinor: -1, date: '2026-11-28', time: '10:00'}]}, 'Q1001')).toBe(true);
  expect(CARD_SAMPLE.number.endsWith('7392')).toBe(true);
});

test('dailyBars sums in and out per day over 7 days', () => {
  const now = new Date(2026, 10, 28, 20, 0);
  const mk = (id: string, date: string, a: number) => ({id, kind: 'send' as const, title: 't', sub: 's', amountMinor: a, date, time: '10:00'});
  const b = dailyBars([mk('a', '2026-11-28', -500), mk('b', '2026-11-28', 1200), mk('c', '2026-11-22', -300), mk('d', '2026-11-21', -999)], now);
  expect(b).toHaveLength(7);
  expect(b[6]).toMatchObject({label: 'Sat', inMinor: 1200, outMinor: 500});
  expect(b[0]).toMatchObject({inMinor: 0, outMinor: 300});
});

test('checkOtp accepts only the sample code', () => {
  expect(checkOtp('48')).toMatch(/all 4/); expect(checkOtp('0000')).toMatch(/does not match/); expect(checkOtp('4821')).toBeNull();
});

test('upcoming marks a due paid only after a bill payment to that biller near the due date', () => {
  const now = new Date(2026, 10, 28, 20, 0);
  const s = seedState(now);
  const before = upcoming(s.txs, now);
  expect(before.every(u => !u.paid)).toBe(true);
  const water = {id: 'w', kind: 'bill' as const, title: 'Nile Water Utility', sub: 'Bill', amountMinor: -1840, date: '2026-11-28', time: '10:00'};
  const after = upcoming([...s.txs, water], now);
  expect(after.find(u => u.billerId === 'b2')!.paid).toBe(true);
  expect(after[after.length - 1].billerId).toBe('b2');
});

test('spendByKind groups money out this month', () => {
  const now = new Date(2026, 5, 15, 12, 0);
  const mk = (id: string, kind: any, amountMinor: number, date: string) => ({id, kind, title: 't', sub: 's', amountMinor, date, time: '10:00'});
  const txs = [mk('a', 'send', -3000, '2026-06-10'), mk('b', 'bill', -1000, '2026-06-11'), mk('c', 'receive', 9000, '2026-06-12'), mk('d', 'send', -5000, '2026-05-30')];
  const r = spendByKind(txs as any, now);
  expect(r.map(x => [x.kind, x.outMinor, x.pct])).toEqual([['send', 3000, 75], ['bill', 1000, 25]]);
  expect(spendByKind([], now)).toEqual([]);
});

test('journeys point at real routes and have steps', () => {
  const routes = ['send', 'add', 'bills', 'qr'];
  expect(JOURNEYS).toHaveLength(4);
  for (const j of JOURNEYS) { expect(routes).toContain(j.route); expect(j.steps.length).toBeGreaterThanOrEqual(3); expect(j.title.length).toBeGreaterThan(0); }
  expect(new Set(JOURNEYS.map(j => j.id)).size).toBe(4);
});
