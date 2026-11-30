# Rasid (working name)

A React Native (bare, TypeScript) wallet app: balance, send money, add money, pay bills, a transactions list and a card screen. It is an independent implementation of the layout of "Payno Finance Solution | Orbix Studio | Mobile App" (https://www.behance.net/gallery/255260777/Payno-Finance-Solution-Orbix-Studio-Mobile-App). The design belongs to Orbix Studio. No file, logo or name from that project is included.

## What it does
Everything runs on the device. Balance, transactions, limit, freeze and hide-balance are saved locally (AsyncStorage key `rasid.v1`). Send, Add Money and Pay Bill check the amount (zero, balance, monthly limit, frozen card, top-up cap), then record the entry after a swipe to confirm.

## What it does not do
No bank, card network, payment provider, KYC, login, backend or exchange rates. Nothing moves real money. QR only explains this. Contacts, billers and cards are invented samples. The sample data (names and values) copies the reference's sample values.

## Run
`npm install`, then `npx react-native run-android`. Tests: `npx jest` (14 tests).

## Test status
- jest: logic and full screen flows via react-test-renderer.
- Web render of the same code (preview/) for screenshots.
- NOT tested: a real Android device or emulator, iOS. The APK is debug-signed and not store-ready.

## Fidelity and known differences from the reference
See docs/case-study-en.md. Font is Hanken Grotesk (OFL) in place of Helvetica Neue (not licensed). Avatars are CC0 headshots (PHOTO_CREDITS.md), not the reference photos. Background, card and button art are my own. The reference is static, so every transition and the keypad press motion are my addition.
