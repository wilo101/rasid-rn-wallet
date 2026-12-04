# Rasid

## Run the actual mobile app with Expo

```sh
npm ci
npm start
```

Open the QR code in Expo Go on iOS or Android, with a client compatible
with Expo SDK 58. The app loads the original fonts and uses Expo SQLite
for local data; this is the actual app, not the separate browser preview.
Expo Go and bare React Native installations have separate app storage.

For a non-device bundle check: `npm run export:expo` builds both mobile
bundles. The checked-in bare React Native files remain in place; their
original Metro command is available as `npm run start:bare`.

React Native app (bare, TypeScript), English LTR, USD. A wallet: balance, send money, add money, pay bills, a transactions list and a card screen. The visual direction was inspired by a public wallet UI concept (see CREDITS.md); the screens, copy, names, figures, art and code here are my own. Not affiliated with any bank. Everything runs on the device: no backend, bank or payment provider.

## Run
    npm install
    npm test
    npx tsc --noEmit -p .
    cd android && ./gradlew assembleRelease     # signed with the debug keystore
Screenshots come from a react-native-web render: `node preview/build.mjs`, then the shoot scripts in `preview/`.

## Screens
Core screens: Home (available balance, quick actions, recent transactions, bottom bar with a raised add button), Wallet (filters, grouped transactions, 7-day activity chart, spending by type, upcoming payments), Cards (card art, freeze, monthly spending limit, funding methods), Send (keypad, limit and balance checks, swipe to confirm), Add Money, Bills and Bill Pay, Done, Notifications, Profile.

Also included: a sign-in flow (create account, log in, verify ID with an on-screen code, nothing collected or sent), About, a sample-journeys list on Profile with Try it buttons, and QR Pay (paste or use sample QR text, order summary, swipe to confirm, a second payment for the same code is refused).

## What works
Send, Add Money and Pay Bill validate the amount (zero, over balance, over the monthly limit, frozen card, top-up cap) and record the entry only after a swipe to confirm. Card freeze, spending limit, hide-balance and card details change stored state. Balance, transactions, limit and card state persist on the device (AsyncStorage key `rasid.v1`, with SQLite tables `tx` and `meta` behind the same store).

## Notes
- Font: Hanken Grotesk (OFL) in place of Helvetica Neue, which is not licensed for this use.
- Avatars are CC0 headshots (PHOTO_CREDITS.md). Names and figures are invented. Background, card and button art are my own.
- Transitions, the keypad press motion and the swipe knob are my own work.
- The case studies are in docs/case-study-en.md and docs/case-study-ar.md.
