export const ART = {
  bg: require('./assets/bg.png'),
  card: require('./assets/card.png'),
  cardFrozen: require('./assets/card_frozen.png'),
  navy: require('./assets/navy.png'),
};
export const ICON = {
  home: require('./icons/home.png'), wallet: require('./icons/wallet.png'), card: require('./icons/card.png'), user: require('./icons/user.png'),
  plus: require('./icons/plus.png'), send: require('./icons/send.png'), bill: require('./icons/bill.png'), history: require('./icons/history.png'),
  eye: require('./icons/eye.png'), eyeoff: require('./icons/eyeoff.png'), bell: require('./icons/bell.png'), back: require('./icons/back.png'),
  chev: require('./icons/chev.png'), close: require('./icons/close.png'), check: require('./icons/check.png'), search: require('./icons/search.png'),
  backspace: require('./icons/backspace.png'), info: require('./icons/info.png'), upright: require('./icons/upright.png'), bank: require('./icons/bank.png'),
  bolt: require('./icons/bolt.png'), drop: require('./icons/drop.png'), flame: require('./icons/flame.png'), wifi: require('./icons/wifi.png'),
  phone: require('./icons/phone.png'), snow: require('./icons/snow.png'), lock: require('./icons/lock.png'), swipe: require('./icons/swipe.png'),
  doc: require('./icons/doc.png'), paycard: require('./icons/paycard.png'), scan: require('./icons/scan.png'), homefill: require('./icons/homefill.png'), arrowdown: require('./icons/arrowdown.png'), arrowup: require('./icons/arrowup.png'),
};
export type IconName = keyof typeof ICON;

export const FACES: Record<string, any> = {
  'Omar Haddad': require('./faces/omar.png'),
  'Daniel Reyes': require('./faces/daniel.png'),
  'Maya Chen': require('./faces/maya.png'),
  'Nora Ellis': require('./faces/nora.png'),
  'Karim Soliman': require('./faces/karim.png'),
  'Layla Hassan': require('./faces/layla.png'),
};
