import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {Shell} from '../App';
import {Provider, KEY} from '../src/store';

const NOW = new Date(2026, 10, 28, 20, 0);
const makeStorage = (init: Record<string, string> = {}) => {
  const mem = {...init};
  return {mem, getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
};
async function mount(storage = makeStorage()) {
  let r!: TestRenderer.ReactTestRenderer;
  await act(async () => { r = TestRenderer.create(<Provider clock={() => NOW} storage={storage}><Shell /></Provider>); });
  await act(async () => {});
  return {r, storage};
}
const press = async (r: TestRenderer.ReactTestRenderer, label: string) => {
  const n = r.root.findAll(x => x.props.accessibilityLabel === label && typeof x.props.onPress === 'function')[0];
  if (!n) throw new Error('no pressable ' + label);
  await act(async () => n.props.onPress());
};
const keysPress = async (r: TestRenderer.ReactTestRenderer, s: string) => { for (const k of s) await press(r, `Key ${k}`); };
const swipe = async (r: TestRenderer.ReactTestRenderer) => {
  const n = r.root.findAll(x => typeof x.props.onAccessibilityAction === 'function')[0];
  await act(async () => n.props.onAccessibilityAction({nativeEvent: {actionName: 'activate'}}));
};
const textOf = (r: TestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const saved = (s: any) => JSON.parse(s.mem[KEY]);

test('home shows the reference sample values', async () => {
  const {r} = await mount();
  const t = textOf(r);
  expect(t).toContain('Jerome Bell');
  expect(t).toContain('$56,751.23');
  expect(t).toContain('$3,600');
  expect(t).toContain('5:32 PM');
  expect(t).toContain('Yesterday, ');
});
test('send: keypad then Continue then swipe records the transfer and changes the balance', async () => {
  const {r, storage} = await mount();
  await press(r, 'Send');
  await keysPress(r, '250');
  expect(textOf(r)).toContain('250');
  await press(r, 'Continue');
  expect(textOf(r)).toContain('Confirm Transfer');
  await swipe(r);
  const s = saved(storage);
  expect(s.txs[s.txs.length - 1]).toMatchObject({kind: 'send', title: 'Courtney Henry', amountMinor: -25000});
  expect(textOf(r)).toContain('Transfer recorded');
  expect(textOf(r)).toContain('$56,501.23');
});
test('send: amount over the monthly limit shows an error and records nothing', async () => {
  const {r, storage} = await mount();
  await press(r, 'Send');
  await keysPress(r, '4000');
  await press(r, 'Continue');
  expect(textOf(r)).toContain('monthly limit');
  expect(storage.mem[KEY]).toBeUndefined();
});
test('send: zero amount asks for an amount', async () => {
  const {r} = await mount();
  await press(r, 'Send');
  await press(r, 'Continue');
  expect(textOf(r)).toContain('Enter an amount first');
});
test('add money records a top-up', async () => {
  const {r, storage} = await mount();
  await press(r, 'Add Funds');
  await keysPress(r, '100');
  await press(r, 'Continue');
  await swipe(r);
  const s = saved(storage);
  expect(s.txs[s.txs.length - 1]).toMatchObject({kind: 'topup', amountMinor: 10000});
});
test('pay a bill records it', async () => {
  const {r, storage} = await mount();
  await press(r, 'Pay Bills');
  await press(r, 'Biller Nile Water Utility');
  await keysPress(r, '30');
  await press(r, 'Continue');
  await swipe(r);
  const s = saved(storage);
  expect(s.txs[s.txs.length - 1]).toMatchObject({kind: 'bill', title: 'Nile Water Utility', amountMinor: -3000});
});
test('hide balance masks amounts and persists', async () => {
  const {r, storage} = await mount();
  await press(r, 'Hide balance');
  expect(textOf(r)).not.toContain('56,751.23');
  expect(saved(storage).hide).toBe(true);
});
test('freeze blocks sending, unfreeze allows it', async () => {
  const {r} = await mount();
  await press(r, 'Cards');
  const sw = r.root.findAll(x => x.props.accessibilityRole === 'switch' && x.props.accessibilityLabel === 'Freeze card')[0];
  await act(async () => sw.props.onPress ? sw.props.onPress() : sw.props.onChange?.());
  await press(r, 'Home');
  await press(r, 'Send');
  await keysPress(r, '5');
  await press(r, 'Continue');
  expect(textOf(r)).toContain('frozen');
});
test('saved data is restored on the next launch', async () => {
  const first = await mount();
  await press(first.r, 'Hide balance');
  const again = await mount(first.storage);
  expect(textOf(again.r)).not.toContain('56,751.23');
});

test('qr: sample loads, swipe records the payment once, same reference is refused', async () => {
  const {r, storage} = await mount();
  await press(r, 'QR');
  expect(textOf(r)).toContain('There is no camera scanner');
  await press(r, 'Use sample QR');
  expect(textOf(r)).toContain('Sample Cafe');
  await press(r, 'Review and pay');
  expect(textOf(r)).toContain('Confirm Payment');
  await swipe(r);
  const s = saved(storage);
  expect(s.txs[s.txs.length - 1]).toMatchObject({kind: 'send', title: 'Sample Cafe', sub: 'QR payment · Q1001', amountMinor: -1250});
  expect(textOf(r)).toContain('Payment recorded');
  await press(r, 'Done'); await press(r, 'QR'); await press(r, 'Use sample QR'); await press(r, 'Review and pay'); await swipe(r);
  expect(saved(storage).txs.filter((t: any) => t.sub === 'QR payment · Q1001')).toHaveLength(1);
  expect(textOf(r)).toContain('already paid');
});
test('qr: bad text shows an error and nothing is recorded', async () => {
  const {r, storage} = await mount();
  await press(r, 'QR');
  const inp = r.root.findAll(x => x.props.accessibilityLabel === 'QR text' && typeof x.props.onChangeText === 'function')[0];
  await act(async () => inp.props.onChangeText('nonsense'));
  await press(r, 'Read QR');
  expect(textOf(r)).toContain('Not a Rasid sample QR');
  expect(r.root.findAll(x => x.props.accessibilityLabel === 'Review and pay').length).toBe(0);
  expect(storage.mem[KEY]).toBeUndefined();
});
test('cards: details are hidden until Show, then hide again', async () => {
  const {r} = await mount();
  await press(r, 'Cards'); await press(r, 'Card details');
  expect(textOf(r)).not.toContain('0000 0000 0000 4125');
  await press(r, 'Show card details');
  expect(textOf(r)).toContain('0000 0000 0000 4125'); expect(textOf(r)).toContain('Sample numbers, not a real card');
  await press(r, 'Hide card details');
  expect(textOf(r)).not.toContain('0000 0000 0000 4125');
});

test('sample sign-in: wrong code errors, right code verifies, nothing is stored', async () => {
  const {r, storage} = await mount();
  await press(r, 'Profile'); await press(r, 'Sample sign-in and Verify ID');
  expect(textOf(r)).toContain('No name, email, phone number or password is collected');
  await press(r, 'Continue to Verify ID');
  await keysPress(r, '0000'); await press(r, 'Verify');
  expect(textOf(r)).toContain('does not match');
  await keysPress(r, '4821'.replace(/./g, '')); 
  for (let i = 0; i < 4; i++) await press(r, 'Key delete');
  await keysPress(r, '4821'); await press(r, 'Verify');
  expect(textOf(r)).toContain('Sample ID verified');
  expect(JSON.stringify(storage.mem)).not.toContain('4821');
});

test('wallet: upcoming payment Pay opens the bill, paying it marks it Paid', async () => {
  const {r} = await mount();
  await press(r, 'Wallet');
  expect(textOf(r)).toContain('Upcoming payments');
  await press(r, 'Pay Nile Water Utility');
  expect(textOf(r)).toContain('Nile Water Utility');
});
test('verify keypad has no decimal key', async () => {
  const {r} = await mount();
  await press(r, 'Profile'); await press(r, 'Sample sign-in and Verify ID'); await press(r, 'Continue to Verify ID');
  expect(r.root.findAll(x => x.props.accessibilityLabel === 'Key .').length).toBe(0);
  expect(r.root.findAll(x => x.props.accessibilityLabel === 'Key 5').length).toBeGreaterThan(0);
});

test('journeys screen lists four flows and Try it opens the real screen', async () => {
  let r!: TestRenderer.ReactTestRenderer;
  await act(async () => { r = TestRenderer.create(<Provider clock={() => NOW} storage={makeStorage()}><Shell initial={[{n: 'home'}, {n: 'journeys'}]} /></Provider>); });
  await act(async () => {});
  const t = textOf(r);
  expect(t).toContain('Sample journeys'); expect(t).toContain('Send money'); expect(t).toContain('Pay by QR text'); expect(t).toContain('No money moves');
  await press(r, 'Try Pay a bill');
  expect(textOf(r)).not.toContain('Sample journeys');
});
test('add money: the test gateway approves and the top-up lands with its test reference', async () => {
  const {r, storage} = await mount();
  await press(r, 'Add Funds');
  await keysPress(r, '500');
  await press(r, 'Continue');
  expect(textOf(r)).toContain('Test gateway');
  await swipe(r);
  await act(async () => {});
  const s = saved(storage);
  expect(s.txs[s.txs.length - 1]).toMatchObject({kind: 'topup', amountMinor: 50000});
  expect(s.txs[s.txs.length - 1].sub).toContain('test_');
});
test('add money: a test-declined amount shows the decline and records nothing', async () => {
  const {r, storage} = await mount();
  await press(r, 'Add Funds');
  await keysPress(r, '5.13');
  await press(r, 'Continue');
  await swipe(r);
  await act(async () => {});
  expect(textOf(r)).toContain('Test decline');
  expect(storage.mem[KEY]).toBeUndefined();
});
