import React, {useEffect, useRef, useState} from 'react';
import {Animated, ScrollView, Text, TextInput, useWindowDimensions, View} from 'react-native';
import {balance, amountMinor, amountText, Filter, filterTxs, groupByDay, limitLeft, money, monthSpent, pressKey, Tx, validateOutgoing, validateTopup, parseQr, dailyBars, spendByKind, JOURNEYS, upcoming, checkOtp, SAMPLE_OTP, SAMPLE_QR, CARD_SAMPLE, type QrOrder} from './logic';
import {BILLERS, CONTACTS, MEMBER, METHODS} from './seed';
import {useApp} from './store';
import {C, F} from './theme';
import {Avatar, Circle, Glass, Header, Icon, IconName, Keypad, NavyButton, Notice, Rise, Row, Sheet, SwipeToConfirm, T, Tap, Toggle} from './ui';
import {ART} from './assets';
import {ImageBackground} from 'react-native';

type Go = (n: string, p?: any) => void;
const TxIcon: Record<Tx['kind'], IconName> = {send: 'arrowup', receive: 'arrowdown', topup: 'plus', bill: 'bill'};
const amt = (t: Tx) => `${t.amountMinor > 0 ? '+' : '-'}${money(Math.abs(t.amountMinor))}`;

function Bell({go}: {go: Go}) {
  return <Circle icon="bell" label="Notifications" size={40} onPress={() => go('notifications')} />;
}

const t12 = (h: string) => { const [a, b] = h.split(':').map(Number); return `${a % 12 || 12}:${String(b).padStart(2, '0')} ${a < 12 ? 'AM' : 'PM'}`; };
function TxRow({t, hide, label}: {t: Tx; hide?: boolean; label?: string}) {
  return (
    <View style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 10}} accessibilityLabel={`${t.title} ${amt(t)}`}>
      <Avatar name={t.title} size={48} />
      <View style={{flex: 1, marginLeft: 12}}>
        <Text style={{fontFamily: F.m, fontSize: 14, color: C.ink}}>{t.title}</Text>
        <Text style={T.small}>{label ? label + ', ' : ''}{t12(t.time)}</Text>
      </View>
      <Text style={{fontFamily: F.m, fontSize: 14, color: C.ink}}>{hide ? '****' : amt(t)}</Text>
    </View>
  );
}

/* ---------- Home ---------- */
export function Home({go}: {go: Go}) {
  const {state, now, toggleHide} = useApp();
  const bal = balance(state);
  const left = limitLeft(state, now);
  const recent = groupByDay(state.txs, now).flatMap(g => g.items.map(t => ({t, g: g.label}))).slice(0, 6);
  const act: {l: string; i: IconName; to: string}[] = [
    {l: 'Send', i: 'send', to: 'send'}, {l: 'Add Funds', i: 'plus', to: 'add'}, {l: 'Pay Bills', i: 'paycard', to: 'bills'}, {l: 'QR', i: 'scan', to: 'qr'},
  ];
  return (
    <ScrollView contentContainerStyle={{paddingBottom: 24}} showsVerticalScrollIndicator={false}>
      <View style={{flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 10}}>
        <Avatar name={MEMBER.name} size={48} />
        <View style={{flex: 1, marginLeft: 12}}>
          <Text style={{fontFamily: F.r, fontSize: 11.5, color: C.grey}}>Welcome Back</Text>
          <Text accessibilityRole="header" style={{fontFamily: F.m, fontSize: 15.5, color: C.ink, marginTop: 1}}>{MEMBER.name}</Text>
        </View>
        <Bell go={go} />
      </View>
      <Rise style={{paddingHorizontal: 12, marginTop: 28}}>
        <Glass radius={28} style={{padding: 18, paddingBottom: 19}}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Icon name="wallet" size={16} color={C.grey} />
            <Text style={{flex: 1, marginLeft: 8, fontFamily: F.r, fontSize: 12.5, color: C.grey}}>Available Balance</Text>
            <Circle icon="upright" label="Open wallet" size={34} navy onPress={() => go('wallet')} />
          </View>
          <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 40}}>
            <Text testID="balance" style={{fontFamily: F.l, fontSize: 41, color: C.ink, letterSpacing: -0.5}}>{state.hide ? '$******' : `$${money(bal)}`}</Text>
            <Tap onPress={toggleHide} accessibilityRole="button" accessibilityLabel={state.hide ? 'Show balance' : 'Hide balance'} style={{marginLeft: 12, padding: 4}}>
              <Icon name={state.hide ? 'eye' : 'eyeoff'} size={18} color={C.grey} />
            </Tap>
          </View>
          <View style={{alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: 'rgba(45,66,117,0.07)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6}}>
            <Icon name="info" size={12} color={C.grey} />
            <Text testID="limit-left" style={{fontFamily: F.r, fontSize: 11, color: C.grey, marginLeft: 6}}>Available Limit · <Text style={{fontFamily: F.m, color: C.ink}}>{state.hide ? '****' : `$${money(left).replace(/\.00$/, '')}`} Left</Text></Text>
            <Icon name="chev" size={10} color={C.grey} style={{marginLeft: 6}} />
          </View>
        </Glass>
      </Rise>
      <View style={{paddingHorizontal: 12}}>
        <Text style={{fontFamily: F.r, fontSize: 13, color: C.ink, marginTop: 24, marginBottom: 16}}>Quick Actions</Text>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6}}>
          {act.map(a => (
            <View key={a.l} style={{alignItems: 'center', width: 64}}>
              <Circle icon={a.i} label={a.l} size={60} onPress={() => go(a.to)} />
              <Text style={{fontFamily: F.r, fontSize: 12.5, color: C.ink, marginTop: 10}}>{a.l}</Text>
            </View>
          ))}
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 26, marginBottom: 14}}>
          <Text style={{flex: 1, fontFamily: F.r, fontSize: 13.5, color: C.ink}}>Recent transactions</Text>
          <Tap onPress={() => go('wallet')} accessibilityRole="button" accessibilityLabel="See all transactions"><Text style={{fontFamily: F.r, fontSize: 12, color: C.grey}}>See All</Text></Tap>
        </View>
        <Glass radius={28} style={{paddingHorizontal: 14, paddingVertical: 6}}>
          {recent.map(({t, g}) => <TxRow key={t.id} t={t} hide={state.hide} label={g} />)}
        </Glass>
        <Text style={{fontFamily: F.r, fontSize: 11, color: C.grey, textAlign: 'center', marginTop: 14}}>Sample data on this phone. No real money moves.</Text>
      </View>
    </ScrollView>
  );
}

/* ---------- Wallet (transactions) ---------- */
export function Wallet({go}: {go: Go}) {
  const {state, now} = useApp();
  const [f, setF] = useState<Filter>('all');
  const groups = groupByDay(filterTxs(state.txs, f), now);
  return (
    <View style={{flex: 1}}>
      <Header title="Wallet" right={<Bell go={go} />} />
      <ScrollView contentContainerStyle={{paddingHorizontal: 20, paddingBottom: 70}}>
        <Glass radius={26} style={{padding: 18}}>
          <Text style={T.small}>Available Balance</Text>
          <Text style={{fontFamily: F.l, fontSize: 30, color: C.ink, marginTop: 6}}>{state.hide ? '$******' : `$${money(balance(state))}`}</Text>
          <Text style={[T.small, {marginTop: 8}]}>Spent this month · {state.hide ? '****' : `$${money(monthSpent(state, now))}`}</Text>
        </Glass>
        <Glass radius={26} style={{padding: 18, marginTop: 16}}>
          <Text style={T.h}>Activity · last 7 days</Text>
          <Text style={T.small}>Computed from the transactions below</Text>
          {(() => {
            const bars = dailyBars(state.txs, now); const mx = Math.max(1, ...bars.map(b => Math.max(b.inMinor, b.outMinor)));
            return (
              <View accessibilityLabel={'Activity chart. ' + bars.map(b => `${b.label}: in ${money(b.inMinor)}, out ${money(b.outMinor)}`).join('. ')} style={{flexDirection: 'row', alignItems: 'flex-end', height: 110, marginTop: 14}}>
                {bars.map((b, i) => (
                  <View key={i} style={{flex: 1, alignItems: 'center'}}>
                    <View style={{flexDirection: 'row', alignItems: 'flex-end', height: 90}}>
                      <View style={{width: 9, height: Math.max(3, 90 * b.inMinor / mx), borderRadius: 5, backgroundColor: C.navy, marginRight: 3}} />
                      <View style={{width: 9, height: Math.max(3, 90 * b.outMinor / mx), borderRadius: 5, backgroundColor: '#9DB2D6'}} />
                    </View>
                    <Text style={{fontFamily: F.r, fontSize: 10.5, color: C.grey, marginTop: 6}}>{b.label}</Text>
                  </View>
                ))}
              </View>
            );
          })()}
          <View style={{flexDirection: 'row', marginTop: 10}}>
            <View style={{width: 10, height: 10, borderRadius: 5, backgroundColor: C.navy}} /><Text style={[T.small, {marginLeft: 6, marginRight: 14}]}>Money in</Text>
            <View style={{width: 10, height: 10, borderRadius: 5, backgroundColor: '#9DB2D6'}} /><Text style={[T.small, {marginLeft: 6}]}>Money out</Text>
          </View>
        </Glass>
        <Glass radius={26} style={{padding: 18, marginTop: 16}}>
          <Text style={T.h}>Spending this month</Text>
          <Text style={T.small}>Money out by type, from the transactions below</Text>
          {spendByKind(state.txs, now).length === 0 && <Text style={[T.body, {marginTop: 10}]}>No spending this month yet.</Text>}
          {spendByKind(state.txs, now).map(k => (
            <View key={k.kind} accessibilityLabel={`${k.label}: $${money(k.outMinor)}, ${k.pct} percent of money out`} style={{marginTop: 12}}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                <Text style={T.h}>{k.label}</Text>
                <Text style={T.small}>{state.hide ? '$****' : `$${money(k.outMinor)}`} · {k.pct}%</Text>
              </View>
              <View style={{height: 8, borderRadius: 4, backgroundColor: 'rgba(45,66,117,0.12)', marginTop: 6}}>
                <View style={{width: `${Math.max(3, k.pct)}%`, height: 8, borderRadius: 4, backgroundColor: C.navy}} />
              </View>
            </View>
          ))}
        </Glass>
        <Glass radius={26} style={{padding: 18, marginTop: 16}}>
          <Text style={T.h}>Upcoming payments</Text>
          <Text style={T.small}>Sample due dates, not real bills</Text>
          {upcoming(state.txs, now).map(u => (
            <View key={u.billerId} accessibilityLabel={`${u.name}, due ${u.dueLabel}, $${money(u.amountMinor)}, ${u.paid ? 'paid' : 'unpaid'}`} style={{flexDirection: 'row', alignItems: 'center', marginTop: 12}}>
              <View style={{flex: 1}}>
                <Text style={T.h}>{u.name}</Text>
                <Text style={T.small}>Due {u.dueLabel} · ${money(u.amountMinor)}</Text>
              </View>
              {u.paid ? <Text style={{fontFamily: F.m, fontSize: 12.5, color: C.green}}>Paid</Text> : (
                <Tap onPress={() => go('billpay', u.billerId)} accessibilityRole="button" accessibilityLabel={`Pay ${u.name}`} style={{paddingHorizontal: 16, height: 34, borderRadius: 17, backgroundColor: C.navy, justifyContent: 'center'}}>
                  <Text style={{fontFamily: F.m, fontSize: 12.5, color: '#fff'}}>Pay</Text>
                </Tap>
              )}
            </View>
          ))}
        </Glass>
        <View style={{flexDirection: 'row', marginTop: 16, marginBottom: 6}}>
          {([['all', 'All'], ['in', 'Money in'], ['out', 'Money out']] as [Filter, string][]).map(([k, l]) => (
            <Tap key={k} onPress={() => setF(k)} accessibilityRole="button" accessibilityLabel={`Filter ${l}`} style={{paddingHorizontal: 16, height: 36, borderRadius: 18, marginRight: 8, justifyContent: 'center', backgroundColor: f === k ? C.navy : 'rgba(255,255,255,0.8)'}}>
              <Text style={{fontFamily: F.m, fontSize: 12.5, color: f === k ? '#fff' : C.ink}}>{l}</Text>
            </Tap>
          ))}
        </View>
        {groups.length === 0 && <Text style={[T.body, {marginTop: 18}]}>Nothing here yet.</Text>}
        {groups.map(g => (
          <View key={g.label}>
            <Text style={{fontFamily: F.m, fontSize: 12.5, color: C.grey, marginTop: 16, marginBottom: 6}}>{g.label}</Text>
            <Glass radius={24} style={{paddingHorizontal: 14, paddingVertical: 4}}>
              {g.items.map(t => <TxRow key={t.id} t={t} hide={state.hide} />)}
            </Glass>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

/* ---------- Cards ---------- */
export function Cards({go}: {go: Go}) {
  const {state, now, toggleFrozen, setLimit} = useApp();
  const [det, setDet] = useState(false);
  const [reveal, setReveal] = useState(false);
  return (
    <View style={{flex: 1}}>
      <Header title="Cards" right={<Bell go={go} />} />
      <ScrollView contentContainerStyle={{paddingHorizontal: 20, paddingBottom: 24}}>
        <ImageBackground source={state.frozen ? ART.cardFrozen : ART.card} resizeMode="stretch" style={{height: 200, padding: 22, justifyContent: 'space-between'}} imageStyle={{borderRadius: 26}}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <Text style={{fontFamily: F.s, fontSize: 17, color: '#fff', letterSpacing: 0.4}}>rasid</Text>
            <Text testID="card-state" style={{fontFamily: F.m, fontSize: 12, color: '#fff'}}>{state.frozen ? 'Frozen' : 'Active'}</Text>
          </View>
          <View>
            <Text style={{fontFamily: F.l, fontSize: 20, color: '#fff', letterSpacing: 2}}>{MEMBER.card}</Text>
            <Text style={{fontFamily: F.r, fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 6}}>{MEMBER.name}  ·  Sample card</Text>
          </View>
        </ImageBackground>
        <Row icon="card" title="Card details" sub="Sample number, expiry and CVV" onPress={() => setDet(true)} label="Card details" />
        <Glass radius={22} style={{flexDirection: 'row', alignItems: 'center', padding: 16, marginTop: 16}}>
          <Icon name="snow" size={20} color={C.navy} />
          <View style={{flex: 1, marginLeft: 12}}>
            <Text style={T.h}>Freeze card</Text>
            <Text style={T.small}>Blocks sending and bill payments</Text>
          </View>
          <Toggle on={state.frozen} onChange={toggleFrozen} label="Freeze card" />
        </Glass>
        <Glass radius={22} style={{padding: 16, marginTop: 12}}>
          <Text style={T.h}>Monthly spending limit</Text>
          <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 10}}>
            <Circle icon="arrowdown" label="Lower limit" size={38} onPress={() => setLimit(state.limitMinor - 100000)} />
            <Text testID="limit" style={{flex: 1, textAlign: 'center', fontFamily: F.l, fontSize: 24, color: C.ink}}>${money(state.limitMinor)}</Text>
            <Circle icon="arrowup" label="Raise limit" size={38} onPress={() => setLimit(state.limitMinor + 100000)} />
          </View>
          <Text style={[T.small, {marginTop: 10, textAlign: 'center'}]}>${money(limitLeft(state, now))} left this month</Text>
        </Glass>
        <Text style={{fontFamily: F.r, fontSize: 13, color: C.ink, marginTop: 20, marginBottom: 10}}>Funding methods (sample)</Text>
        {METHODS.map(m => <Row key={m.id} icon={m.icon} title={m.name} sub={m.mask} right={<View />} />)}
      </ScrollView>
      <Sheet visible={det} onClose={() => { setDet(false); setReveal(false); }} title="Card details" subtitle="Sample numbers, not a real card">
        <Info k="Card number" v={reveal ? CARD_SAMPLE.number : MEMBER.card} /><Info k="Expiry" v={reveal ? CARD_SAMPLE.expiry : '••/••'} /><Info k="CVV" v={reveal ? CARD_SAMPLE.cvv : '•••'} />
        <NavyButton label={reveal ? 'Hide card details' : 'Show card details'} onPress={() => setReveal(r => !r)} style={{marginTop: 12}} />
      </Sheet>
    </View>
  );
}

/* ---------- Profile ---------- */
export function Profile({go}: {go: Go}) {
  const {state, toggleHide, reset} = useApp();
  const [sure, setSure] = useState(false);
  return (
    <View style={{flex: 1}}>
      <Header title="Profile" right={<Bell go={go} />} />
      <ScrollView contentContainerStyle={{paddingHorizontal: 20, paddingBottom: 24}}>
        <View style={{alignItems: 'center', marginVertical: 14}}>
          <Avatar name={MEMBER.name} size={84} />
          <Text style={{fontFamily: F.m, fontSize: 18, color: C.ink, marginTop: 12}}>{MEMBER.name}</Text>
          <Text style={T.small}>Sample profile</Text>
        </View>
        <Row icon="eye" title="Hide balance" sub="Mask amounts on Home and Wallet" right={<Toggle on={state.hide} onChange={toggleHide} label="Hide balance toggle" />} />
        <Row icon="card" title="Cards and limit" onPress={() => go('cards')} />
        <Row icon="history" title="All transactions" onPress={() => go('wallet')} />
        <Row icon="user" title="Sample sign-in and Verify ID" sub="Demo flow, nothing collected" onPress={() => go('welcome')} />
        <Row icon="history" title="Sample journeys" sub="How the four flows go" onPress={() => go('journeys')} />
        <Row icon="info" title="About, credits and limits" onPress={() => go('about')} />
        {sure ? (
          <Glass radius={20} style={{padding: 14, marginTop: 6}}>
            <Text style={T.body}>Replace everything with the original sample data?</Text>
            <View style={{flexDirection: 'row', marginTop: 12}}>
              <NavyButton label="Yes, reset sample data" onPress={() => {reset(); setSure(false);}} style={{flex: 1, marginRight: 8}} />
              <Tap onPress={() => setSure(false)} accessibilityRole="button" accessibilityLabel="Cancel reset" style={{paddingHorizontal: 14, justifyContent: 'center'}}><Text style={{fontFamily: F.m, color: C.navy}}>Cancel</Text></Tap>
            </View>
          </Glass>
        ) : (
          <Tap onPress={() => setSure(true)} accessibilityRole="button" accessibilityLabel="Reset sample data" style={{alignSelf: 'center', padding: 14}}><Text style={{fontFamily: F.m, color: C.red}}>Reset sample data</Text></Tap>
        )}
      </ScrollView>
    </View>
  );
}

/* ---------- Amount screen shared by Send / Add Money / Bill ---------- */
function AmountView({title, back, top, value, onKey, onContinue, error, bottomNote, extra, go}: {
  title: string; back: () => void; top: React.ReactNode; value: string; onKey: (k: string) => void; onContinue: () => void; error: string | null; bottomNote?: React.ReactNode; extra?: React.ReactNode; go: Go;
}) {
  const short = useWindowDimensions().height < 720;
  const blink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([Animated.timing(blink, {toValue: 0, duration: 520, useNativeDriver: false}), Animated.timing(blink, {toValue: 1, duration: 520, useNativeDriver: false})]));
    a.start();
    return () => a.stop();
  }, [blink]);
  return (
    <View style={{flex: 1}}>
      <Header title={title} onBack={back} right={<Bell go={go} />} />
      <ScrollView style={{flex: 1}} contentContainerStyle={{paddingHorizontal: 12, paddingBottom: 8}} showsVerticalScrollIndicator={false}>
        {top}
        <Glass radius={24} style={{padding: 16, marginTop: 12}}>
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
            <Text style={{fontFamily: F.r, fontSize: 12, color: C.grey}}>Enter Amount</Text>
            <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(45,66,117,0.07)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4}}>
              <Text style={{fontFamily: F.m, fontSize: 11.5, color: C.ink}}>USD</Text>
            </View>
          </View>
          <View style={{flexDirection: 'row', alignItems: 'center', marginTop: -2}}>
            <Text testID="amount" accessibilityLabel={`Amount $${amountText(value)} US dollars`} style={{fontFamily: F.l, fontSize: 41, color: value ? C.ink : '#B7BFD0'}}>{value ? amountText(value) : '0.00'}</Text>
            <Animated.View style={{width: 2, height: 40, marginLeft: 3, backgroundColor: C.navy, opacity: blink}} />
          </View>
          {extra}
        </Glass>
        {bottomNote}
        {error ? <Text accessibilityRole="alert" testID="amount-error" style={{fontFamily: F.m, fontSize: 12.5, color: C.red, marginTop: 8, marginLeft: 4}}>{error}</Text> : null}
        <NavyButton label="Continue" onPress={onContinue} style={{marginTop: 12}} />
        {short ? <View style={{marginHorizontal: -12, marginTop: 14}}><Keypad onKey={onKey} /></View> : null}
      </ScrollView>
      <View style={{paddingBottom: short ? 0 : 14}}>
        {short ? null : <Keypad onKey={onKey} />}
      </View>
    </View>
  );
}

const Info = ({k, v, green}: {k: string; v: string; green?: boolean}) => (
  <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5}}>
    <Text style={T.small}>{k}</Text>
    <Text style={{fontFamily: F.m, fontSize: 12.5, color: green ? C.green : C.ink}}>{v}</Text>
  </View>
);

/* ---------- Send ---------- */
export function Send({go, back}: {go: Go; back: () => void}) {
  const {state, now, send} = useApp();
  const [cid, setCid] = useState(CONTACTS[0].id);
  const [v, setV] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [pick, setPick] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [payPick, setPayPick] = useState(false);
  const c = CONTACTS.find(x => x.id === cid)!;
  const a = amountMinor(v);
  const onContinue = () => {
    const e = validateOutgoing(state, a, now);
    setErr(e);
    if (!e) setConfirm(true);
  };
  const doSend = () => {
    const r = send(c.name, a);
    setConfirm(false);
    if (r.ok) go('done', {kind: 'send', title: 'Transfer recorded', who: c.name, amount: a, id: r.tx.id});
    else setErr(r.error);
  };
  return (
    <View style={{flex: 1}}>
      <AmountView go={go} title="Send Money" back={back} value={v} error={err}
        onKey={k => {setV(pressKey(v, k)); setErr(null);}} onContinue={onContinue}
        top={
          <Glass radius={24} style={{flexDirection: 'row', alignItems: 'center', padding: 18}}>
            <Avatar name={c.name} size={54} />
            <View style={{flex: 1, marginLeft: 12}}>
              <Text style={{fontFamily: F.m, fontSize: 16, color: C.ink}}>{c.name}</Text>
              <Text style={[T.small, {marginTop: 3}]}>{c.account}</Text>
            </View>
            <Tap onPress={() => setPick(true)} accessibilityRole="button" accessibilityLabel="Change recipient" style={{paddingHorizontal: 14, height: 30, borderRadius: 15, backgroundColor: 'rgba(45,66,117,0.07)', justifyContent: 'center'}}><Text style={{fontFamily: F.m, fontSize: 11.5, color: C.ink}}>Change</Text></Tap>
          </Glass>
        }
        extra={<View style={{backgroundColor: 'rgba(45,66,117,0.06)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, marginTop: 6}}><Info k="Estimated Delivery" v="Instant · recorded now" /></View>}
        bottomNote={
          <Glass radius={24} style={{flexDirection: 'row', alignItems: 'center', padding: 16, marginTop: 12}}>
            <View style={{width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(45,66,117,0.08)', alignItems: 'center', justifyContent: 'center'}}><Icon name="wallet" size={17} color={C.navy} /></View>
            <View style={{flex: 1, marginLeft: 12}}>
              <Text style={{fontFamily: F.m, fontSize: 16, color: C.ink}}>Rasid Card</Text>
              <Text style={T.small}>{MEMBER.card}</Text>
            </View>
            <Tap onPress={() => setPayPick(true)} accessibilityRole="button" accessibilityLabel="Change payment method" style={{paddingHorizontal: 14, height: 30, borderRadius: 15, backgroundColor: 'rgba(45,66,117,0.07)', justifyContent: 'center'}}><Text style={{fontFamily: F.m, fontSize: 11.5, color: C.ink}}>Change</Text></Tap>
          </Glass>
        }
      />
      <Sheet visible={payPick} onClose={() => setPayPick(false)} title="Pay from" subtitle="Only the Rasid card can pay in this build">
        <Row icon="card" title="Rasid Card" sub={`${MEMBER.card}  ·  Balance $${money(balance(state))}`} onPress={() => setPayPick(false)} label="Pay from Rasid Card" />
      </Sheet>
      <Sheet visible={pick} onClose={() => setPick(false)} title="Choose recipient" subtitle="Sample contacts">
        {CONTACTS.map(x => (
          <Tap key={x.id} onPress={() => {setCid(x.id); setPick(false);}} accessibilityRole="button" accessibilityLabel={`Recipient ${x.name}`} style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 8}}>
            <Avatar name={x.name} size={40} />
            <View style={{flex: 1, marginLeft: 12}}><Text style={{fontFamily: F.m, fontSize: 14, color: C.ink}}>{x.name}</Text><Text style={T.small}>{x.account}</Text></View>
            {x.id === cid && <Icon name="check" size={16} color={C.navy} />}
          </Tap>
        ))}
      </Sheet>
      <Sheet visible={confirm} onClose={() => setConfirm(false)}>
        <Text style={{fontFamily: F.m, fontSize: 15, color: C.ink, marginBottom: 10}}>Confirm Transfer</Text>
        <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(45,66,117,0.05)', borderRadius: 18, padding: 14}}>
          <View style={{alignItems: 'center', flex: 1}}><View style={{width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(45,66,117,0.08)', alignItems: 'center', justifyContent: 'center'}}><Icon name="wallet" size={18} color={C.navy} /></View><Text style={{fontFamily: F.m, fontSize: 12.5, color: C.ink, marginTop: 6}}>Rasid Card</Text><Text style={T.small}>{MEMBER.card}</Text></View>
          <Icon name="chev" size={14} color={C.grey} />
          <View style={{alignItems: 'center', flex: 1}}><Avatar name={c.name} size={40} /><Text style={{fontFamily: F.m, fontSize: 12.5, color: C.ink, marginTop: 6}}>{c.name}</Text><Text style={T.small}>{c.account}</Text></View>
        </View>
        <Text style={{fontFamily: F.m, fontSize: 12.5, color: C.ink, marginTop: 14}}>Transfer Details:</Text>
        <Info k="Delivery" v="Instant · recorded now" /><Info k="Transfer Fee" v="$0.00" green /><Info k="Currency" v="USD" />
        <Info k="Total Amount" v={`$${money(a)}`} />
        <SwipeToConfirm onConfirm={doSend} />
      </Sheet>
    </View>
  );
}

/* ---------- Add money ---------- */
export function AddMoney({go, back}: {go: Go; back: () => void}) {
  const {addMoney, gatewayLabel} = useApp();
  const [busy, setBusy] = useState(false);
  const [mid, setMid] = useState(METHODS[1].id);
  const [v, setV] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [pick, setPick] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const m = METHODS.find(x => x.id === mid)!;
  const a = amountMinor(v);
  const doAdd = async () => {
    if (busy) return;
    setBusy(true);
    const r = await addMoney(m.name, a);
    setBusy(false);
    setConfirm(false);
    if (r.ok) go('done', {kind: 'topup', title: 'Top-up recorded', who: `${m.name} ${m.mask}`, amount: a, id: r.tx.id});
    else setErr(r.error);
  };
  const Method = ({onChange}: {onChange: () => void}) => (
    <Glass radius={22} style={{flexDirection: 'row', alignItems: 'center', padding: 14, marginTop: 10}}>
      <View style={{width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(45,66,117,0.08)', alignItems: 'center', justifyContent: 'center'}}><Icon name={m.icon} size={17} color={C.navy} /></View>
      <View style={{flex: 1, marginLeft: 12}}><Text style={{fontFamily: F.m, fontSize: 13.5, color: C.ink}}>{m.name}</Text><Text style={T.small}>{m.mask}</Text></View>
      <Tap onPress={onChange} accessibilityRole="button" accessibilityLabel="Change method" style={{paddingHorizontal: 14, height: 30, borderRadius: 15, backgroundColor: 'rgba(45,66,117,0.07)', justifyContent: 'center'}}><Text style={{fontFamily: F.m, fontSize: 11.5, color: C.ink}}>Change</Text></Tap>
    </Glass>
  );
  return (
    <View style={{flex: 1}}>
      <AmountView go={go} title="Add Money" back={back} value={v} error={err}
        top={<Glass radius={22} style={{flexDirection: 'row', alignItems: 'center', padding: 14}}>
          <View style={{width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(45,66,117,0.08)', alignItems: 'center', justifyContent: 'center'}}><Icon name="wallet" size={17} color={C.navy} /></View>
          <View style={{flex: 1, marginLeft: 12}}><Text style={{fontFamily: F.m, fontSize: 16, color: C.ink}}>Rasid Card</Text><Text style={T.small}>{MEMBER.card}</Text></View>
        </Glass>}
        onKey={k => {setV(pressKey(v, k)); setErr(null);}}
        onContinue={() => { const e = validateTopup(a); setErr(e); if (!e) setConfirm(true); }}
        extra={<View style={{backgroundColor: 'rgba(45,66,117,0.06)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, marginTop: 6}}><Info k="Estimated Delivery" v="Instant · recorded now" /><Text style={[T.small, {paddingBottom: 4}]}>{gatewayLabel}</Text></View>}
        bottomNote={<Method onChange={() => setPick(true)} />}
      />
      <Sheet visible={pick} onClose={() => setPick(false)} title="Add Money" subtitle="Choose your preferred method (sample accounts)">
        {METHODS.map(x => (
          <Tap key={x.id} onPress={() => {setMid(x.id); setPick(false);}} accessibilityRole="button" accessibilityLabel={`Method ${x.name}`} style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 10}}>
            <Icon name={x.icon} size={20} color={C.navy} />
            <View style={{flex: 1, marginLeft: 14}}><Text style={{fontFamily: F.m, fontSize: 14, color: C.ink}}>{x.name}</Text><Text style={T.small}>{x.mask}</Text></View>
            <Icon name="chev" size={13} color={C.grey} />
          </Tap>
        ))}
      </Sheet>
      <Sheet visible={confirm} onClose={() => setConfirm(false)} title="Confirm Top-up">
        <Info k="From" v={`${m.name} ${m.mask}`} /><Info k="Fee" v="$0.00" green /><Info k="Total Amount" v={`$${money(a)}`} />
        <SwipeToConfirm onConfirm={doAdd} />
      </Sheet>
    </View>
  );
}

/* ---------- Bills ---------- */
export function Bills({go, back}: {go: Go; back: () => void}) {
  const [q, setQ] = useState('');
  const list = BILLERS.filter(b => (b.name + b.kind).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <View style={{flex: 1}}>
      <Header title="Provider" onBack={back} />
      <View style={{paddingHorizontal: 18}}>
        <Glass radius={26} style={{flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 48}}>
          <Icon name="search" size={16} color={C.grey} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search provider" placeholderTextColor="#A5ADBF" accessibilityLabel="Search provider" style={{flex: 1, marginLeft: 10, fontFamily: F.r, fontSize: 14.5, color: C.ink}} />
        </Glass>
      </View>
      <ScrollView contentContainerStyle={{padding: 18, paddingBottom: 60}}>
        {list.length === 0 && <Text style={T.body}>No provider matches.</Text>}
        {list.map(b => <Row key={b.id} icon={b.icon} title={b.name} sub={b.kind} onPress={() => go('billpay', b.id)} label={`Biller ${b.name}`} />)}
        <Notice text="Providers are invented samples. Paying one records the bill on this phone only." />
      </ScrollView>
    </View>
  );
}

export function BillPay({id, go, back}: {id: string; go: Go; back: () => void}) {
  const {state, now, payBill} = useApp();
  const b = BILLERS.find(x => x.id === id)!;
  const [v, setV] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const a = amountMinor(v);
  const doPay = () => {
    const r = payBill(b.name, a);
    setConfirm(false);
    if (r.ok) go('done', {kind: 'bill', title: 'Bill recorded', who: b.name, amount: a, id: r.tx.id});
    else setErr(r.error);
  };
  return (
    <View style={{flex: 1}}>
      <AmountView go={go} title="Pay Bill" back={back} value={v} error={err}
        onKey={k => {setV(pressKey(v, k)); setErr(null);}}
        onContinue={() => { const e = validateOutgoing(state, a, now); setErr(e); if (!e) setConfirm(true); }}
        top={<Glass radius={22} style={{flexDirection: 'row', alignItems: 'center', padding: 14}}>
          <View style={{width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(45,66,117,0.08)', alignItems: 'center', justifyContent: 'center'}}><Icon name={b.icon} size={19} color={C.navy} /></View>
          <View style={{flex: 1, marginLeft: 12}}><Text style={{fontFamily: F.m, fontSize: 14, color: C.ink}}>{b.name}</Text><Text style={T.small}>Account {b.account}</Text></View>
        </Glass>}
        extra={<View style={{backgroundColor: 'rgba(45,66,117,0.06)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, marginTop: 6}}><Info k="Pay from" v={`Rasid Card ${MEMBER.card}`} /></View>}
      />
      <Sheet visible={confirm} onClose={() => setConfirm(false)} title="Payment Confirmation">
        <Info k="Provider" v={b.name} /><Info k="Account" v={b.account} /><Info k="Fee" v="$0.00" green /><Info k="Total Amount" v={`$${money(a)}`} />
        <SwipeToConfirm onConfirm={doPay} />
      </Sheet>
    </View>
  );
}

/* ---------- Done ---------- */
export function Done({p, go}: {p: {kind: string; title: string; who: string; amount: number; id: string}; go: Go}) {
  const {state} = useApp();
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(pop, {toValue: 1, useNativeDriver: false, bounciness: 10, speed: 12}).start(); }, [pop]);
  return (
    <View style={{flex: 1, paddingHorizontal: 22, justifyContent: 'center'}}>
      <View style={{alignItems: 'center'}}>
        <Animated.View style={{width: 84, height: 84, borderRadius: 42, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center', transform: [{scale: pop}]}}>
          <Icon name="check" size={38} color="#fff" />
        </Animated.View>
        <Text accessibilityRole="header" style={{fontFamily: F.r, fontSize: 24, color: C.ink, marginTop: 22}}>{p.title}</Text>
        <Text testID="done-amount" style={{fontFamily: F.l, fontSize: 40, color: C.ink, marginTop: 8}}>${money(p.amount)}</Text>
        <Text style={[T.body, {marginTop: 6, color: C.grey}]}>{p.kind === 'topup' ? 'from' : 'to'} {p.who}</Text>
      </View>
      <Glass radius={22} style={{padding: 16, marginTop: 28}}>
        <Info k="Reference" v={p.id.toUpperCase()} /><Info k="Fee" v="$0.00" green /><Info k="New balance" v={`$${money(balance(state))}`} />
      </Glass>
      <Notice text="Recorded on this phone only. No money moved and nothing was sent to a bank, a person or a provider." />
      <NavyButton label="Done" onPress={() => go('home')} style={{marginTop: 10}} />
    </View>
  );
}

/* ---------- Small screens ---------- */
export function Notifications({back}: {back: () => void}) {
  return (
    <View style={{flex: 1}}>
      <Header title="Notifications" onBack={back} />
      <View style={{padding: 20}}><Notice text="No notifications. This app does not send any." /></View>
    </View>
  );
}
export function Qr({go, back}: {go: Go; back: () => void}) {
  const {state, now, payQr} = useApp();
  const [txt, setTxt] = useState('');
  const [order, setOrder] = useState<QrOrder | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const read = (raw: string) => {
    const r = parseQr(raw);
    if (!r.ok) { setErr(r.error); setOrder(null); return; }
    const e = validateOutgoing(state, r.order.amountMinor, now);
    setOrder(r.order); setErr(e);
  };
  const pay = () => {
    if (!order) return;
    const r = payQr(order.merchant, order.amountMinor, order.ref);
    setConfirm(false);
    if (r.ok) go('done', {kind: 'send', title: 'Payment recorded', who: order.merchant, amount: order.amountMinor, id: r.tx.id});
    else setErr(r.error);
  };
  return (
    <View style={{flex: 1}}>
      <Header title="QR Pay" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}} keyboardShouldPersistTaps="handled">
        <Notice text="There is no camera scanner in this build. Paste or type the QR text, or load the sample. Nothing is charged: a record is added on this phone only." />
        <TextInput accessibilityLabel="QR text" value={txt} onChangeText={t => { setTxt(t); setErr(null); setOrder(null); }} placeholder="RASID-SAMPLE|merchant=...|amount=...|ref=..." placeholderTextColor="#7B86A3" autoCapitalize="none" autoCorrect={false} multiline
          style={{marginTop: 12, minHeight: 84, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(45,66,117,0.25)', backgroundColor: '#fff', padding: 12, fontFamily: F.r, fontSize: 14, color: C.ink}} />
        <View style={{flexDirection: 'row', gap: 10, marginTop: 12}}>
          <Tap onPress={() => { setTxt(SAMPLE_QR); setErr(null); read(SAMPLE_QR); }} accessibilityRole="button" accessibilityLabel="Use sample QR" style={{flex: 1, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: C.navy, alignItems: 'center', justifyContent: 'center'}}><Text style={{fontFamily: F.m, fontSize: 14, color: C.navy}}>Use sample QR</Text></Tap>
          <Tap onPress={() => read(txt)} accessibilityRole="button" accessibilityLabel="Read QR" style={{flex: 1, height: 46, borderRadius: 23, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center'}}><Text style={{fontFamily: F.m, fontSize: 14, color: '#fff'}}>Read QR</Text></Tap>
        </View>
        {err ? <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={{fontFamily: F.m, fontSize: 13.5, color: '#B42318', marginTop: 12}}>{err}</Text> : null}
        {order ? (
          <Glass radius={22} style={{padding: 16, marginTop: 16}}>
            <Text style={T.h}>Order</Text>
            <Info k="Merchant (sample)" v={order.merchant} /><Info k="Reference" v={order.ref} /><Info k="Fee" v="$0.00" green /><Info k="Total" v={`$${money(order.amountMinor)}`} />
            <NavyButton label="Review and pay" disabled={!!err} onPress={() => setConfirm(true)} style={{marginTop: 12}} />
          </Glass>
        ) : null}
      </ScrollView>
      <Sheet visible={confirm} onClose={() => setConfirm(false)}>
        <Text style={{fontFamily: F.m, fontSize: 15, color: C.ink, marginBottom: 10}}>Confirm Payment</Text>
        {order ? <><Info k="To" v={order.merchant} /><Info k="Total Amount" v={`$${money(order.amountMinor)}`} /></> : null}
        <SwipeToConfirm onConfirm={pay} label="Swipe to Pay" />
      </Sheet>
    </View>
  );
}
export function About({back}: {back: () => void}) {
  const P = ({h, t}: {h: string; t: string}) => (<View style={{marginBottom: 14}}><Text style={T.h}>{h}</Text><Text style={[T.body, {marginTop: 4}]}>{t}</Text></View>);
  return (
    <View style={{flex: 1}}>
      <Header title="About and limits" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}}>
        <P h="What this is" t="Rasid is a wallet app that keeps its data on this phone: a balance, a list of transactions, sample contacts, billers and cards. Everything you see is invented sample data until you add your own records." />
        <P h="What it does not do" t="It does not connect to a bank, card network, payment provider or biller. It cannot move money, charge a card, verify an identity or pay a bill. Send, Add Money and Pay Bill only add a record to the list on this phone. QR, notifications and currency exchange are not included." />
        <P h="Design reference" t="The visual design follows 'Payno Finance Solution | Orbix Studio | Mobile App' by Orbix Studio on Behance (https://www.behance.net/gallery/255260777/Payno-Finance-Solution-Orbix-Studio-Mobile-App). The design belongs to its authors. This is an independent React Native implementation with its own code and images. No file, logo or name from that project is included." />
        <P h="Fonts" t="Hanken Grotesk (SIL Open Font License 1.1). The reference uses Helvetica Neue, which is not licensed for this project." />
        <P h="Pictures" t="Avatar photos are CC0 headshots from Wikimedia Commons (see PHOTO_CREDITS.md). They are not the people in the reference, and the people shown are not customers. Names beside them are sample names. Contacts without a photo show initials." />
      </ScrollView>
    </View>
  );
}

/* ---------- Journeys: how the sample flows go ---------- */
export function Journeys({go, back}: {go: (n: string, p?: any) => void; back: () => void}) {
  return (
    <View style={{flex: 1}}>
      <Header title="Sample journeys" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}}>
        <Text style={T.body}>Four flows you can try. Every one records sample data on this phone only. No money moves.</Text>
        {JOURNEYS.map(j => (
          <Glass key={j.id} radius={24} style={{padding: 16, marginTop: 14}}>
            <Text style={T.h}>{j.title}</Text>
            <Text style={T.small}>{j.goal}</Text>
            {j.steps.map((s, i) => (
              <View key={i} style={{flexDirection: 'row', marginTop: 10}} accessible accessibilityLabel={`Step ${i + 1}: ${s}`}>
                <View style={{width: 24, height: 24, borderRadius: 12, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center'}}><Text style={{fontFamily: F.m, fontSize: 12, color: '#fff'}}>{i + 1}</Text></View>
                <Text style={[T.body, {flex: 1, marginLeft: 10}]}>{s}</Text>
              </View>
            ))}
            <Tap onPress={() => go(j.route)} accessibilityRole="button" accessibilityLabel={`Try ${j.title}`} style={{marginTop: 14, height: 44, borderRadius: 22, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center'}}>
              <Text style={{fontFamily: F.m, fontSize: 14, color: '#fff'}}>Try it</Text>
            </Tap>
          </Glass>
        ))}
      </ScrollView>
    </View>
  );
}

/* ---------- Sample sign-in (no real identity, password or code delivery) ---------- */
export function Welcome({go, back}: {go: Go; back: () => void}) {
  const [mode, setMode] = useState<'create' | 'login'>('create');
  return (
    <View style={{flex: 1}}>
      <Header title={mode === 'create' ? 'Create Account' : 'Welcome Back'} onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 40}}>
        <Notice text="Sample sign-in. No name, email, phone number or password is collected or stored. The next step shows its own sample code." />
        <View style={{flexDirection: 'row', marginTop: 16}}>
          {(['create', 'login'] as const).map(m => (
            <Tap key={m} onPress={() => setMode(m)} accessibilityRole="button" accessibilityLabel={m === 'create' ? 'Sample create account' : 'Sample log in'} style={{paddingHorizontal: 16, height: 36, borderRadius: 18, marginRight: 8, justifyContent: 'center', backgroundColor: mode === m ? C.navy : 'rgba(255,255,255,0.75)'}}>
              <Text style={{fontFamily: F.m, fontSize: 12.5, color: mode === m ? '#fff' : C.ink}}>{m === 'create' ? 'Create account' : 'Log in'}</Text>
            </Tap>
          ))}
        </View>
        <Glass radius={22} style={{padding: 16, marginTop: 16}}>
          <Info k="Name" v={MEMBER.name} /><Info k="Contact" v="sample@rasid.invalid" /><Info k="Password" v="Not used in this sample" />
        </Glass>
        <NavyButton label={mode === 'create' ? 'Continue to Verify ID' : 'Log in with sample data'} onPress={() => go('verify')} style={{marginTop: 18}} />
      </ScrollView>
    </View>
  );
}

export function Verify({go, back}: {go: Go; back: () => void}) {
  const [v, setV] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const onKey = (k: string) => { setErr(null); setV(c => (k === 'del' ? c.slice(0, -1) : c.length < 4 && /^\d$/.test(k) ? c + k : c)); };
  const submit = () => { const e = checkOtp(v); setErr(e); if (!e) setOk(true); };
  return (
    <View style={{flex: 1}}>
      <Header title="Verify ID" onBack={back} />
      <ScrollView contentContainerStyle={{paddingBottom: 24}}>
      <View style={{paddingHorizontal: 20}}>
        <Notice text={`Sample code for this demo: ${SAMPLE_OTP}. Nothing is sent to any phone or email.`} />
        <View accessibilityLabel={`Code entered: ${v.length} of 4 digits`} style={{flexDirection: 'row', justifyContent: 'center', marginTop: 20}}>
          {[0, 1, 2, 3].map(i => (
            <View key={i} style={{width: 56, height: 62, borderRadius: 16, marginHorizontal: 6, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: i === v.length ? C.navy : 'rgba(150,165,195,0.4)'}}>
              <Text style={{fontFamily: F.l, fontSize: 26, color: C.ink}}>{v[i] ?? ''}</Text>
            </View>
          ))}
        </View>
        {err ? <Text accessibilityRole="alert" style={{fontFamily: F.r, fontSize: 12.5, color: C.red, textAlign: 'center', marginTop: 12}}>{err}</Text> : null}
        {ok ? <Text style={{fontFamily: F.m, fontSize: 13.5, color: C.green, textAlign: 'center', marginTop: 12}}>Sample ID verified</Text> : null}
        <NavyButton label={ok ? 'Go to Home' : 'Verify'} onPress={ok ? () => go('home') : submit} style={{marginTop: 16}} />
      </View>
      <View style={{marginTop: 14, marginHorizontal: 12, paddingTop: 12, backgroundColor: C.navy, borderRadius: 28}}><Keypad onKey={onKey} noDot /></View>
      </ScrollView>
    </View>
  );
}
