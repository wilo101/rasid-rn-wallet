import {FACES} from './assets';
import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, Image, ImageBackground, PanResponder, Platform, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle} from 'react-native';
import {ART, ICON, IconName} from './assets';
import {initials} from './logic';
import {C, F} from './theme';

const NATIVE = Platform.OS !== 'web';
export type {IconName};

export const T = StyleSheet.create({
  title: {fontFamily: F.r, fontSize: 22, color: C.ink},
  h: {fontFamily: F.m, fontSize: 15, color: C.ink},
  body: {fontFamily: F.r, fontSize: 14, color: C.ink, lineHeight: 20},
  small: {fontFamily: F.r, fontSize: 12, color: C.grey},
  label: {fontFamily: F.m, fontSize: 12.5, color: C.ink},
});

export const Icon = ({name, size = 20, color = C.ink, style}: {name: IconName; size?: number; color?: string; style?: any}) => (
  <Image source={ICON[name]} style={[{width: size, height: size, tintColor: color}, style]} resizeMode="contain" />
);

const APressable = Animated.createAnimatedComponent(Pressable);
/** Pressable with a spring press scale. */
export function Tap({style, onPressIn, onPressOut, scale = 0.96, ...rest}: any) {
  const sc = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(sc, {toValue: v, speed: 60, bounciness: 0, useNativeDriver: NATIVE}).start();
  return <APressable {...rest} onPressIn={(e: any) => {to(scale); onPressIn?.(e);}} onPressOut={(e: any) => {to(1); onPressOut?.(e);}} style={[style, {transform: [{scale: sc}]}]} />;
}

export function Rise({children, delay = 0, style}: {children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle>}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, {toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE}).start(); }, [v, delay]);
  return <Animated.View style={[style, {opacity: v, transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [16, 0]})}]}]}>{children}</Animated.View>;
}

export const Glass = ({children, style, radius = 26}: {children: React.ReactNode; style?: StyleProp<ViewStyle>; radius?: number}) => (
  <View style={[{backgroundColor: C.glass, borderRadius: radius, borderWidth: 1, borderColor: C.glassBorder, elevation: 2, shadowColor: '#2D4275', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: {width: 0, height: 4}}, style]}>{children}</View>
);

export const Circle = ({icon, size = 40, onPress, label, navy, tint}: {icon: IconName; size?: number; onPress?: () => void; label: string; navy?: boolean; tint?: string}) => (
  <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
    style={{width: size, height: size, borderRadius: size / 2, backgroundColor: navy ? C.navy : 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', borderWidth: navy ? 0 : 1, borderColor: C.glassBorder, elevation: 1}}>
    <Icon name={icon} size={size * 0.4} color={tint ?? (navy ? '#fff' : '#3A4565')} />
  </Tap>
);

export const NavyButton = ({label, onPress, disabled, style}: {label: string; onPress?: () => void; disabled?: boolean; style?: StyleProp<ViewStyle>}) => (
  <Tap onPress={disabled ? undefined : onPress} accessibilityRole="button" accessibilityLabel={label} style={[{opacity: disabled ? 0.5 : 1}, style]}>
    <ImageBackground source={ART.navy} resizeMode="stretch" style={{height: 50, alignItems: 'center', justifyContent: 'center'}} imageStyle={{borderRadius: 25}}>
      <Text style={{fontFamily: F.m, fontSize: 15, color: '#fff'}}>{label}</Text>
    </ImageBackground>
  </Tap>
);

export const Avatar = ({name, size = 42}: {name: string; size?: number}) => {
  if (FACES[name]) return <Image source={FACES[name]} accessibilityLabel={name} style={{width: size, height: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: '#fff'}} />;
  const hues = ['#D6E0F2', '#E3DCEB', '#D4E6EA', '#E8E0D2', '#DCE4D6'];
  const bg = hues[name.length % hues.length];
  return (
    <View style={{width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff'}}>
      <Text style={{fontFamily: F.m, fontSize: size * 0.36, color: C.navy}}>{initials(name)}</Text>
    </View>
  );
};

export const Header = ({title, onBack, right}: {title: string; onBack?: () => void; right?: React.ReactNode}) => (
  <View style={{flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, height: 84}}>
    <View style={{width: 40}}>{onBack ? <Circle icon="back" label="Back" onPress={onBack} /> : null}</View>
    <Text accessibilityRole="header" style={{flex: 1, textAlign: 'center', fontFamily: F.r, fontSize: 24, color: C.ink}}>{title}</Text>
    <View style={{width: 40, alignItems: 'flex-end'}}>{right}</View>
  </View>
);

export const Notice = ({text}: {text: string}) => (
  <View style={{backgroundColor: 'rgba(45,66,117,0.07)', borderRadius: 16, padding: 12, marginVertical: 8}}>
    <Text style={{fontFamily: F.r, fontSize: 12, lineHeight: 17, color: C.navy}}>{text}</Text>
  </View>
);

export const Row = ({icon, title, sub, right, onPress, label}: {icon?: IconName; title: string; sub?: string; right?: React.ReactNode; onPress?: () => void; label?: string}) => (
  <Tap onPress={onPress} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={label ?? title}>
    <Glass radius={20} style={{flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 10}}>
      {icon && <View style={{width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(45,66,117,0.08)', alignItems: 'center', justifyContent: 'center', marginRight: 12}}><Icon name={icon} size={18} color={C.navy} /></View>}
      <View style={{flex: 1}}>
        <Text style={{fontFamily: F.m, fontSize: 14, color: C.ink}}>{title}</Text>
        {sub ? <Text style={[T.small, {marginTop: 2}]}>{sub}</Text> : null}
      </View>
      {right ?? (onPress ? <Icon name="chev" size={14} color={C.grey} /> : null)}
    </Glass>
  </Tap>
);

export const Toggle = ({on, onChange, label}: {on: boolean; onChange: () => void; label: string}) => (
  <Pressable onPress={onChange} accessibilityRole="switch" accessibilityState={{checked: on}} accessibilityLabel={label}
    style={{width: 48, height: 28, borderRadius: 14, backgroundColor: on ? C.navy : '#C9D1E0', padding: 3, justifyContent: 'center'}}>
    <View style={{width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', alignSelf: on ? 'flex-end' : 'flex-start'}} />
  </Pressable>
);

export const Keypad = ({onKey, noDot}: {onKey: (k: string) => void; noDot?: boolean}) => {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', noDot ? '' : '.', '0', 'del'];
  return (
    <View style={{flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, justifyContent: 'space-between'}}>
      {keys.map((k, i) => k === '' ? <View key={'sp' + i} style={{width: '31.5%', height: 50, marginBottom: 9}} /> : (
        <Tap key={k} onPress={() => onKey(k)} accessibilityRole="button" accessibilityLabel={k === 'del' ? 'Key delete' : `Key ${k}`} scale={0.92}
          style={{width: '31.5%', height: 50, marginBottom: 9, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)', alignItems: 'center', justifyContent: 'center'}}>
          {k === 'del' ? <Icon name="backspace" size={22} color="#fff" /> : <Text style={{fontFamily: F.r, fontSize: 24, color: '#fff'}}>{k}</Text>}
        </Tap>
      ))}
    </View>
  );
};

/** Bottom sheet with a round close button above it, as in the reference. */
export function Sheet({visible, onClose, children, title, subtitle}: {visible: boolean; onClose: () => void; children: React.ReactNode; title?: string; subtitle?: string}) {
  const v = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(v, {toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE}).start();
    } else {
      Animated.timing(v, {toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: NATIVE}).start(({finished}) => finished && setMounted(false));
    }
  }, [visible, v]);
  if (!mounted) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={{position: 'absolute', top: -120, left: 0, right: 0, bottom: -120, backgroundColor: 'rgba(27,36,64,0.28)', opacity: v}}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
      </Animated.View>
      <Animated.View style={{position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', opacity: v, transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [380, 0]})}]}}>
        <Circle icon="close" label="Close sheet" onPress={onClose} size={40} />
        <View style={{alignSelf: 'stretch', marginTop: 12, marginHorizontal: 10, marginBottom: 10, backgroundColor: '#FAFCFF', borderRadius: 30, padding: 18, paddingBottom: 22}}>
          {title ? <Text style={{fontFamily: F.m, fontSize: 15, color: C.ink}}>{title}</Text> : null}
          {subtitle ? <Text style={[T.small, {marginTop: 2, marginBottom: 12}]}>{subtitle}</Text> : null}
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

/** Drag the knob across to confirm. Screen readers get an "activate" action instead of a drag. */
export function SwipeToConfirm({onConfirm, label = 'Swipe to Continue'}: {onConfirm: () => void; label?: string}) {
  const x = useRef(new Animated.Value(0)).current;
  const w = useRef(0);
  const done = useRef(false);
  const KNOB = 44;
  const cb = useRef(onConfirm);
  cb.current = onConfirm;
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, g) => { if (!done.current) x.setValue(Math.max(0, Math.min(w.current - KNOB - 8, g.dx))); },
    onPanResponderRelease: (_, g) => {
      const max = w.current - KNOB - 8;
      if (!done.current && g.dx > max * 0.75) {
        done.current = true;
        Animated.timing(x, {toValue: max, duration: 120, useNativeDriver: false}).start(() => cb.current());
      } else if (!done.current) Animated.spring(x, {toValue: 0, useNativeDriver: false, bounciness: 6}).start();
    },
  })).current;
  return (
    <View onLayout={e => { w.current = e.nativeEvent.layout.width; }} accessible accessibilityRole="adjustable" accessibilityLabel={label}
      accessibilityActions={[{name: 'activate', label: 'Confirm'}]} onAccessibilityAction={() => { if (!done.current) { done.current = true; cb.current(); } }}
      style={{height: 52, borderRadius: 26, backgroundColor: C.navy, justifyContent: 'center', marginTop: 14}}>
      <Text style={{position: 'absolute', alignSelf: 'center', fontFamily: F.m, fontSize: 14, color: '#fff'}}>{label}</Text>
      <Animated.View {...pan.panHandlers} style={{width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: '#fff', marginLeft: 4, alignItems: 'center', justifyContent: 'center', transform: [{translateX: x}]}}>
        <Icon name="swipe" size={18} color={C.navy} />
      </Animated.View>
      <View style={{position: 'absolute', right: 16}}><Icon name="chev" size={14} color="#fff" /></View>
    </View>
  );
}
