export type TxKind = 'send' | 'receive' | 'topup' | 'bill';
export type Tx = {id: string; kind: TxKind; title: string; sub: string; amountMinor: number; date: string; time: string; sample?: boolean};
export type Contact = {id: string; name: string; account: string};
export type Biller = {id: string; name: string; kind: string; icon: 'bolt' | 'drop' | 'flame' | 'wifi' | 'phone'; account: string; blurb: string};
export type Method = {id: string; name: string; mask: string; icon: 'bank' | 'card'};
export type State = {
  opening: number; hide: boolean; frozen: boolean; limitMinor: number; txs: Tx[]; seq: number;
};

export const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());

export function money(minor: number): string {
  const neg = minor < 0;
  const a = Math.abs(Math.round(minor));
  const w = String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${neg ? '-' : ''}${w}.${pad(a % 100)}`;
}

/** Keypad state is a plain string such as "250." or "12.5". */
export function pressKey(cur: string, key: string): string {
  if (key === 'del') return cur.slice(0, -1);
  if (key === '.') {
    if (cur.includes('.')) return cur;
    return (cur === '' ? '0' : cur) + '.';
  }
  if (!/^[0-9]$/.test(key)) return cur;
  if (cur.includes('.')) return cur.split('.')[1].length >= 2 ? cur : cur + key;
  if (cur === '0') return key;
  if (cur.length >= 7) return cur;
  return cur + key;
}
export function amountMinor(s: string): number {
  if (!s) return 0;
  const [w, c = ''] = s.split('.');
  return parseInt(w || '0', 10) * 100 + parseInt((c + '00').slice(0, 2), 10);
}
export function amountText(s: string): string {
  if (!s) return '0.00';
  const [w, c] = s.split('.');
  const wi = String(parseInt(w || '0', 10)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return c === undefined ? wi : `${wi}.${c}`;
}

export const balance = (s: State) => s.opening + s.txs.reduce((a, t) => a + t.amountMinor, 0);
export function monthSpent(s: State, now: Date): number {
  const ym = iso(now).slice(0, 7);
  return s.txs.filter(t => t.amountMinor < 0 && t.date.startsWith(ym)).reduce((a, t) => a - t.amountMinor, 0);
}
export const limitLeft = (s: State, now: Date) => Math.max(0, s.limitMinor - monthSpent(s, now));

/** Returns an error message, or null when the outgoing amount is allowed. */
export function validateOutgoing(s: State, amt: number, now: Date): string | null {
  if (amt <= 0) return 'Enter an amount first.';
  if (s.frozen) return 'Your Rasid card is frozen. Unfreeze it in Cards to continue.';
  if (amt > balance(s)) return `Not enough balance. You have $${money(balance(s))}.`;
  if (amt > limitLeft(s, now)) return `Over your monthly limit. $${money(limitLeft(s, now))} left this month.`;
  return null;
}
export function validateTopup(amt: number): string | null {
  if (amt <= 0) return 'Enter an amount first.';
  if (amt > 5000000) return 'The most you can add at once is $50,000.00.';
  return null;
}

export function dayLabel(d: string, now: Date): string {
  if (d === iso(now)) return 'Today';
  if (d === iso(addDays(now, -1))) return 'Yesterday';
  const [y, m, dd] = d.split('-').map(Number);
  return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${dd}${y !== now.getFullYear() ? `, ${y}` : ''}`;
}
export type Filter = 'all' | 'in' | 'out';
export function filterTxs(txs: Tx[], f: Filter): Tx[] {
  return txs.filter(t => (f === 'all' ? true : f === 'in' ? t.amountMinor > 0 : t.amountMinor < 0));
}
export function sortTxs(txs: Tx[]): Tx[] {
  return [...txs].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
}
export function groupByDay(txs: Tx[], now: Date): {label: string; items: Tx[]}[] {
  const out: {label: string; items: Tx[]}[] = [];
  for (const t of sortTxs(txs)) {
    const label = dayLabel(t.date, now);
    const last = out[out.length - 1];
    if (last && last.label === label) last.items.push(t);
    else out.push({label, items: [t]});
  }
  return out;
}
export const initials = (n: string) => n.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
export const maskText = (s: string, hide: boolean) => (hide ? '••••••' : s);
export function clampLimit(v: number): number {
  return Math.min(5000000, Math.max(100000, v));
}

/** QR payment payloads. There is no camera scanner: the payload is typed, pasted or loaded from a sample. */
export type QrOrder = {merchant: string; amountMinor: number; ref: string};
export const SAMPLE_QR = 'RASID-SAMPLE|merchant=Sample Cafe|amount=12.50|ref=Q1001';
export function parseQr(raw: string): {ok: true; order: QrOrder} | {ok: false; error: string} {
  const parts = raw.trim().split('|');
  if (parts[0] !== 'RASID-SAMPLE') return {ok: false, error: 'Not a Rasid sample QR. It must start with RASID-SAMPLE.'};
  const f: Record<string, string> = {};
  for (const p of parts.slice(1)) {
    const i = p.indexOf('='); if (i < 1) return {ok: false, error: 'Unreadable field in the QR text.'};
    const k = p.slice(0, i); if (!['merchant', 'amount', 'ref'].includes(k) || k in f) return {ok: false, error: 'Unknown or repeated field in the QR text.'};
    f[k] = p.slice(i + 1);
  }
  if (!f.merchant || !/^[A-Za-z0-9 .'&-]{1,40}$/.test(f.merchant)) return {ok: false, error: 'The merchant name is missing or has unsupported characters.'};
  if (!f.ref || !/^[A-Za-z0-9]{1,16}$/.test(f.ref)) return {ok: false, error: 'The reference is missing or invalid.'};
  if (!f.amount || !/^\d{1,6}(\.\d{1,2})?$/.test(f.amount)) return {ok: false, error: 'The amount is missing or invalid.'};
  const [w, c = ''] = f.amount.split('.'); const minor = Number(w) * 100 + Number(c.padEnd(2, '0'));
  if (minor <= 0) return {ok: false, error: 'The amount must be more than zero.'};
  return {ok: true, order: {merchant: f.merchant, amountMinor: minor, ref: f.ref}};
}
export const qrPaid = (s: State, ref: string): boolean => s.txs.some(t => t.sub === 'QR payment · ' + ref);
/** Sample card details. Not a real card number. */
export const CARD_SAMPLE = {number: '0000 0000 0000 7392', expiry: '09/30', cvv: '000'};

export type DayBar = {label: string; inMinor: number; outMinor: number};
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** Money in and out per day for the last `days` days ending today. Computed from the transaction list. */
export function dailyBars(txs: Tx[], now: Date, days = 7): DayBar[] {
  const out: DayBar[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = addDays(now, -i); const k = iso(d);
    const day = txs.filter(t => t.date === k);
    out.push({label: DOW[d.getDay()], inMinor: day.filter(t => t.amountMinor > 0).reduce((a, t) => a + t.amountMinor, 0), outMinor: day.filter(t => t.amountMinor < 0).reduce((a, t) => a - t.amountMinor, 0)});
  }
  return out;
}

/** Sample sign-in. The code is shown on screen, nothing is sent, no password or identity is collected. */
export const SAMPLE_OTP = '4821';
export function checkOtp(entered: string): string | null {
  if (entered.length < 4) return 'Enter all 4 digits.';
  return entered === SAMPLE_OTP ? null : 'That code does not match the sample code on this screen.';
}

export type Due = {billerId: string; name: string; inDays: number; amountMinor: number};
/** Sample upcoming bills, invented for this demo. */
export const SAMPLE_DUES: Due[] = [
  {billerId: 'b2', name: 'Nile Water Utility', inDays: 3, amountMinor: 1840},
  {billerId: 'b4', name: 'FiberLink Internet', inDays: 6, amountMinor: 3999},
  {billerId: 'b3', name: 'Gas Network', inDays: 9, amountMinor: 2210},
  {billerId: 'b1', name: 'City Electricity', inDays: 14, amountMinor: 4500},
];
export type UpcomingRow = Due & {dueLabel: string; paid: boolean};
/** A due counts as paid when a bill payment to that biller was recorded within 7 days before its due date, or later. */
export function upcoming(txs: Tx[], now: Date): UpcomingRow[] {
  return SAMPLE_DUES.map(d => {
    const due = addDays(now, d.inDays);
    const from = iso(addDays(due, -7));
    const paid = txs.some(t => t.kind === 'bill' && t.title === d.name && t.date >= from);
    return {...d, dueLabel: `${DOW[due.getDay()]} ${due.getDate()}/${due.getMonth() + 1}`, paid};
  }).sort((a, b) => Number(a.paid) - Number(b.paid) || a.inDays - b.inDays);
}

export type KindShare = {kind: TxKind; label: string; outMinor: number; pct: number};
const KIND_LABEL: Record<TxKind, string> = {send: 'Sent to people', receive: 'Received', topup: 'Top-ups', bill: 'Bills'};
/** Money out this month by kind (send, bill). Percent is of the total money out; empty when nothing was spent. */
export function spendByKind(txs: Tx[], now: Date): KindShare[] {
  const ym = iso(now).slice(0, 7);
  const out = txs.filter(t => t.amountMinor < 0 && t.date.slice(0, 7) === ym);
  const total = out.reduce((a, t) => a - t.amountMinor, 0);
  if (total === 0) return [];
  return (['send', 'bill'] as TxKind[]).map(k => { const m = out.filter(t => t.kind === k).reduce((a, t) => a - t.amountMinor, 0); return {kind: k, label: KIND_LABEL[k], outMinor: m, pct: Math.round((m / total) * 100)}; }).filter(x => x.outMinor > 0).sort((a, b) => b.outMinor - a.outMinor);
}

export type Journey = {id: string; title: string; goal: string; route: string; steps: string[]};
/** Plain-language walk-throughs of the sample flows. Each route is a real screen in the app. */
export const JOURNEYS: Journey[] = [
  {id: 'send', title: 'Send money', goal: 'Record a transfer to a sample contact.', route: 'send', steps: ['Pick a contact', 'Type the amount on the keypad', 'Check the limit message, if any', 'Swipe to confirm', 'See the receipt and the new balance']},
  {id: 'topup', title: 'Add money', goal: 'Record a top-up from a sample method.', route: 'add', steps: ['Choose a sample method', 'Type the amount', 'Confirm', 'See the receipt']},
  {id: 'bill', title: 'Pay a bill', goal: 'Record a payment to a sample biller.', route: 'bills', steps: ['Pick a biller', 'Check the due amount', 'Confirm', 'See it marked Paid in Upcoming payments']},
  {id: 'qr', title: 'Pay by QR text', goal: 'Read a typed sample QR code and record the payment.', route: 'qr', steps: ['Paste or use the sample QR text', 'Check merchant and amount', 'Confirm', 'Paying the same order twice is blocked']},
];
