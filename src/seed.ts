import {monthSpent, addDays, Biller, Contact, hhmm, iso, Method, State, Tx} from './logic';

export const CONTACTS: Contact[] = [
  {id: 'k1', name: 'Courtney Henry', account: 'AC: 122 6122 EB12'},
  {id: 'k2', name: 'Alex Morgan', account: 'AC: 118 4410 7A03'},
  {id: 'k3', name: 'Henry Arthur', account: 'AC: 120 3307 4C19'},
  {id: 'k4', name: 'Cody Fisher', account: 'AC: 124 6128 9D40'},
  {id: 'k5', name: 'Kristin Watson', account: 'AC: 126 7782 1F05'},
];
export const BILLERS: Biller[] = [
  {id: 'b1', name: 'City Electricity', kind: 'Residential and commercial', icon: 'bolt', account: '4471-2290', blurb: 'Sample biller'},
  {id: 'b2', name: 'Nile Water Utility', kind: 'Household water', icon: 'drop', account: '8820-1146', blurb: 'Sample biller'},
  {id: 'b3', name: 'Gas Network', kind: 'Natural gas supply', icon: 'flame', account: '2093-7718', blurb: 'Sample biller'},
  {id: 'b4', name: 'FiberLink Internet', kind: 'Home broadband', icon: 'wifi', account: '6611-0842', blurb: 'Sample biller'},
  {id: 'b5', name: 'Mobile Top-up', kind: 'Prepaid credit', icon: 'phone', account: '010 0000 0000', blurb: 'Sample biller'},
];
export const METHODS: Method[] = [
  {id: 'm1', name: 'Bank Account', mask: '•••• 6122', icon: 'bank'},
  {id: 'm2', name: 'Visa Card', mask: '•••• 4125', icon: 'card'},
  {id: 'm3', name: 'Mastercard', mask: '•••• 8841', icon: 'card'},
];
export const MEMBER = {name: 'Jerome Bell', card: '•••• 4125'};

export function seedState(now: Date): State {
  const d = (n: number) => iso(addDays(now, -n));
  const mk = (id: string, kind: Tx['kind'], title: string, sub: string, amountMinor: number, date: string, time: string): Tx => ({id, kind, title, sub, amountMinor, date, time, sample: true});
  const txs: Tx[] = [
    mk('s1', 'receive', 'Jerome Bell', 'Received', 8089, d(0), '17:32'),
    mk('s2', 'send', 'Cody Fisher', 'Sent', -1099, d(0), '14:40'),
    mk('s3', 'send', 'Kristin Watson', 'Sent', -1500, d(1), '18:51'),
    mk('s4', 'receive', 'Alex Morgan', 'Received', 12000, d(1), '11:20'),
    mk('s5', 'send', 'Courtney Henry', 'Sent', -25000, d(2), '20:05'),
    mk('s6', 'bill', 'City Electricity', 'Bill', -4500, d(3), '09:15'),
  ];
  void hhmm;
  const sum = txs.reduce((a, t) => a + t.amountMinor, 0);
  const st: State = {opening: 5675123 - sum, hide: false, frozen: false, limitMinor: 0, txs, seq: 100};
  st.limitMinor = 360000 + monthSpent(st, now);
  return st;
}
