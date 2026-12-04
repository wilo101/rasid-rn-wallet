import type {Storage} from './src/db';
import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, ImageBackground, Platform, SafeAreaView, StatusBar, Text, View} from 'react-native';
import {ART} from './src/assets';
import {About, AddMoney, BillPay, Bills, Cards, Done, Home, Journeys, Notifications, Profile, Qr, Send, Verify, Wallet, Welcome} from './src/screens';
import {Provider} from './src/store';
import {C, F} from './src/theme';
import {Circle, Icon, IconName, Sheet, Tap} from './src/ui';
import {Row} from './src/ui';

type Route = {n: string; p?: any};
const TABS: {n: string; label: string; icon: IconName}[] = [
  {n: 'home', label: 'Home', icon: 'home'},
  {n: 'wallet', label: 'Wallet', icon: 'wallet'},
  {n: 'cards', label: 'Cards', icon: 'paycard'},
  {n: 'profile', label: 'Profile', icon: 'user'},
];
const NATIVE = Platform.OS !== 'web';

export function Shell({initial}: {initial?: Route[]}) {
  const [stack, setStack] = useState<Route[]>(initial ?? [{n: 'home'}]);
  const [menu, setMenu] = useState(false);
  const [kind, setKind] = useState<'push' | 'back' | 'tab'>('tab');
  const cur = stack[stack.length - 1];
  const isTab = TABS.some(t => t.n === cur.n);
  const go = (n: string, p?: any) => {
    const tab = TABS.some(t => t.n === n);
    setMenu(false);
    setKind(tab ? 'tab' : 'push');
    setStack(s => (tab ? [{n}] : [...s, {n, p}]));
  };
  const back = () => { setKind('back'); setStack(s => (s.length > 1 ? s.slice(0, -1) : s)); };
  const enter = useRef(new Animated.Value(1)).current;
  const key = stack.length + ':' + cur.n + ':' + String(cur.p?.id ?? cur.p ?? '');
  useEffect(() => {
    enter.setValue(0);
    Animated.timing(enter, {toValue: 1, duration: kind === 'push' ? 380 : 300, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE}).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const dx = kind === 'push' ? 36 : kind === 'back' ? -24 : 0;
  const dy = kind === 'tab' ? 12 : 0;
  let body: React.ReactNode;
  switch (cur.n) {
    case 'home': body = <Home go={go} />; break;
    case 'wallet': body = <Wallet go={go} />; break;
    case 'cards': body = <Cards go={go} />; break;
    case 'profile': body = <Profile go={go} />; break;
    case 'send': body = <Send go={go} back={back} />; break;
    case 'add': body = <AddMoney go={go} back={back} />; break;
    case 'bills': body = <Bills go={go} back={back} />; break;
    case 'billpay': body = <BillPay id={cur.p} go={go} back={back} />; break;
    case 'done': body = <Done p={cur.p} go={go} />; break;
    case 'notifications': body = <Notifications back={back} />; break;
    case 'qr': body = <Qr go={go} back={back} />; break;
    case 'welcome': body = <Welcome go={go} back={back} />; break;
    case 'verify': body = <Verify go={go} back={back} />; break;
    case 'journeys': body = <Journeys go={go} back={back} />; break;
    case 'about': body = <About back={back} />; break;
    default: body = <Home go={go} />;
  }
  const navTab = (t: typeof TABS[number]) => {
    const on = cur.n === t.n;
    return (
      <Tap key={t.n} onPress={() => go(t.n)} accessibilityRole="tab" accessibilityState={{selected: on}} accessibilityLabel={t.label} style={{flex: 1, alignItems: 'center'}}>
        <Icon name={on && t.n === 'home' ? 'homefill' : t.icon} size={24} color={on ? C.navy : '#8993AD'} />
        <Text style={{fontFamily: on ? F.s : F.r, fontSize: 11, marginTop: 5, color: on ? C.navy : '#8993AD'}}>{t.label}</Text>
      </Tap>
    );
  };
  return (
    <ImageBackground source={ART.bg} resizeMode="stretch" style={{flex: 1, backgroundColor: '#EDF1F7'}}>
      <SafeAreaView style={{flex: 1, paddingTop: NATIVE ? (StatusBar.currentHeight ?? 0) : 50}}>
        <StatusBar barStyle="dark-content" />
        <Animated.View style={{flex: 1, paddingBottom: isTab ? 104 : 0, opacity: enter, transform: [{translateX: enter.interpolate({inputRange: [0, 1], outputRange: [dx, 0]})}, {translateY: enter.interpolate({inputRange: [0, 1], outputRange: [dy, 0]})}]}}>{body}
          {isTab && (
            <View pointerEvents="none" style={{position: 'absolute', left: 0, right: 0, bottom: 104, height: 42}}>
              {Array.from({length: 14}, (_, i) => <View key={i} style={{height: 3, backgroundColor: `rgba(163,178,207,${((i + 1) / 14).toFixed(2)})`}} />)}
            </View>
          )}
        </Animated.View>
        {isTab && (
          <View style={{position: 'absolute', left: 14, right: 14, bottom: 16, height: 76, backgroundColor: 'rgba(255,255,255,0.985)', borderRadius: 34, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, elevation: 8, shadowColor: '#2D4275', shadowOpacity: 0.16, shadowRadius: 20, shadowOffset: {width: 0, height: 8}}}>
            {navTab(TABS[0])}{navTab(TABS[1])}
            <View style={{width: 76, alignItems: 'center'}}>
              <Circle icon="plus" label="New action" size={58} navy onPress={() => setMenu(true)} />
            </View>
            {navTab(TABS[2])}{navTab(TABS[3])}
          </View>
        )}
        <Sheet visible={menu} onClose={() => setMenu(false)} title="Quick Actions" subtitle="Everything is recorded on this phone only">
          <Row icon="send" title="Send Money" onPress={() => go('send')} />
          <Row icon="plus" title="Add Money" onPress={() => go('add')} />
          <Row icon="bill" title="Pay Bills" onPress={() => go('bills')} />
        </Sheet>
      </SafeAreaView>
    </ImageBackground>
  );
}

export default function App({storage}: {storage?: Storage} = {}) {
  return (
    <Provider storage={storage}>
      <Shell />
    </Provider>
  );
}
