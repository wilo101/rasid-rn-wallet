# Rasid coverage

Reference: "Payno Finance Solution" by Orbix Studio (Behance 255260777). Designer credit: see CREDITS.md.

## Built and tested (jest, 37 tests, react-test-renderer)
Home, Wallet (filters, grouped transactions), Cards (freeze, spending limit, sample card details with show/hide), Profile, Send (keypad, limit error, swipe confirm), Add Money, Bills and Bill Pay, Done, Notifications, Wallet upcoming payments (sample dues; Pay opens the bill, a recorded payment marks it Paid), Wallet activity chart (last 7 days, computed from transactions), Sample sign-in (Create Account / Log in, Verify ID with on-screen sample code 4821, nothing collected or sent), About, QR Pay (paste or sample QR text, order summary, swipe confirm, double-pay refused).

## Not built from the reference
- Real account creation, login and ID verification (the sample flow is a demo only).
- User-journey boards: a "Sample journeys" screen (Profile) lists four flows step by step with Try it buttons; the reference journey artwork is not reproduced. The Wallet has a sample activity chart, a spending-by-type card and upcoming payments, but not the reference dashboard layout.
- Camera QR scanning (text input only, labelled in the UI).

## Sample logic (labelled in the app)
All balances, transactions, the card number, expiry and CVV and QR orders are sample values stored on the phone. No money moves. No real card or bank data is collected.

## Untested
Real device or emulator, iOS, other browsers, font scaling, screen reader, real small phones. Web captures at 360x640 and 320x568 were checked for Wallet, Cards, QR, sign-in.

## Platform layer (added)
Implemented and tested (Jest 37 pass, tsc clean):
- TypeScript throughout.
- Redux Toolkit store (`src/redux.ts`): slice with hydrate, addTx, toggles, limit, reset. Screens still use the same `useApp()` hook.
- SQLite persistence (`src/db.ts`, op-sqlite): real tables `tx` and `meta`, written in one transaction with rollback. Tested against Node's built-in SQLite in Jest, including rollback and one-time read of the old AsyncStorage snapshot. The native module is packaged in the APK (arm64); it has not been run on a device.
- Payment gateway seam (`src/gateway.ts`): `PaymentGateway` interface with a local `TestGateway` (no network, no card data). It approves, declines amounts ending in .13, enforces a $5,000 limit and is idempotent. Add Money goes through it and the screen says "Test gateway: no real charge is made".
Not built:
- React Navigation: navigation is still the custom stack in App.tsx.
- Firebase auth or data, FCM push, any real payment provider (Stripe or other). No keys or accounts are connected.
- Local notifications in this app. Smartwatch. Tablet layout. Store signing and listing.
Security notes from the release APK manifest (aapt2 xmltree): permissions are INTERNET and a generated receiver permission; allowBackup=false; usesCleartextTraffic=false. npm audit --omit=dev: 0 vulnerabilities after the new packages.
