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
  'Jerome Bell': require('./faces/jerome.png'),
  'Cody Fisher': require('./faces/cody.png'),
  'Kristin Watson': require('./faces/kristin.png'),
  'Alex Morgan': require('./faces/alex.png'),
  'Henry Arthur': require('./faces/henry.png'),
  'Courtney Henry': require('./faces/courtney.png'),
};
