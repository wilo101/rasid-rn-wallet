<p align="center"><img src="docs/showcase/rasid-hero.jpg" alt="Rasid app screens, design render" width="520"></p>

<p align="center"><sub>Design render built from the app's own screenshots. All data shown is sample data.</sub></p>

# RASID (mobile study build, milestone 1)

React Native app (bare, TypeScript), English LTR, USD. A wallet: balance, send money, add money, pay bills, a transactions list and a card screen. It is an independent implementation of the layout of "Payno Finance Solution" by Orbix Studio on Behance (see CREDITS.md). Not affiliated with its designers or any bank. Everything runs on the device: no bank, card network, payment provider, KYC, login, backend or exchange rates. All numbers are sample data.

## Run
    npm install
    npm test
    npx tsc --noEmit -p .
    cd android && ./gradlew assembleRelease     # signed with the debug keystore
Screenshots come from a react-native-web render: `node preview/build.mjs`, then the shoot scripts in `preview/`.

## Screens
Following the reference: Home (available balance, quick actions, recent transactions, bottom bar with a raised add button), Wallet (filters, grouped transactions, 7-day activity chart, spending by type, upcoming payments), Cards (card art, freeze, monthly spending limit, funding methods), Send (keypad, limit and balance checks, swipe to confirm), Add Money, Bills and Bill Pay, Done, Notifications, Profile.

Added by me (not visible in the reference): a sample sign-in flow (create account, log in, verify ID with an on-screen sample code, nothing collected or sent), About, a sample-journeys list on Profile with Try it buttons, and QR Pay (paste or use sample QR text, order summary, swipe to confirm, a second payment for the same code is refused).

## What works
Send, Add Money and Pay Bill validate the amount (zero, over balance, over the monthly limit, frozen card, top-up cap) and record the entry only after a swipe to confirm. Card freeze, spending limit, hide-balance and card details change stored state. Balance, transactions, limit and card state persist on the device (AsyncStorage key `rasid.v1`, with SQLite tables `tx` and `meta` behind the same store).

## Not tested
Native Android runtime: the release APK builds, but was never installed or launched, so startup and fonts on a device are unverified. No iOS build, no emulator or device, no store check, no font-scaling or screen-reader audit. Layout was checked in a desktop-browser render (react-native-web) at 390x844, 360x640 and 320x568.

## Showcase

<p align="center">
<img src="docs/showcase/rasid-series1.jpg" alt="Rasid screen render" width="320">
<img src="docs/showcase/rasid-series2.jpg" alt="Rasid screen render" width="320">
</p>

### Tests and structure

<p align="center"><img src="docs/showcase/rasid-evidence.jpg" alt="Rasid source structure and automated test results" width="640"></p>

<sub>The test counts in the image come from a real run of this repo's test suite (37 Jest tests: logic 13, platform/SQLite and gateway 6, screen flows 18). See COVERAGE.md for what is and is not covered. Personal portfolio build, sample data only.</sub>

## Notes
- Font: Hanken Grotesk (OFL) in place of Helvetica Neue, which is not licensed for this use.
- Avatars are CC0 headshots (PHOTO_CREDITS.md), not the reference photos. Background, card and button art are my own.
- The reference is static, so every transition and the keypad press motion are my addition.
- The case studies are in docs/case-study-en.md and docs/case-study-ar.md.
