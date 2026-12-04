# Rasid: a wallet app built from a reference design

Personal build by Abdelrahman Walaa. Not a client project.

**Goal.** Build the layout of the Orbix Studio "Payno" wallet design as a working React Native app, as close to the reference as I can get, and be clear where it differs.

**What I built.** Home (balance, limit, quick actions, recent transactions), Send Money with keypad and confirm sheet, Add Money, Pay Bills, Wallet list with filters, Cards (freeze, monthly limit), Profile, notifications, QR (explains it is not included), About.

**Behaviour that was tested (jest, 14 tests).** Keypad rules, amount maths, validation (zero, balance, monthly limit, frozen, top-up cap), day grouping, month spending, home values, send/add/bill flows through the real screens, hide balance, freeze, and data restored after restart.

**Design match.** Rendered screens were compared side by side with crops of the reference board (Home and Send checked; other screens have no clear reference crop). Home and Send are close in layout but not identical. Known differences: font, avatars, icon style, background and card art, no status bar or notch in the web render, currency fixed to USD (no exchange screen), delivery line reads "Instant, recorded now". Screens I added without a reference: Cards, Profile, notifications, About.

**Layout on small screens.** The Send and Add Money screens scroll on screens shorter than 720px (checked in a 320x568 web render, not on a device; font scaling not tested).

**Motion.** The reference is static. Screen transitions, keypad press scale, the sheet and the swipe knob are my own.

**Limits.** Sample data only. No real transfers. Tested on jest and a web render only: no device, no iOS. Debug-signed APK, not store-ready.

**Credit.** Design: Orbix Studio. Implementation: Abdelrahman Walaa.

**Small-screen check.** On a 320x568 web viewport, all 12 keypad keys and Continue on Send were scrolled into view and confirmed not covered (preview/reach.js). A text-size check was tried with page zoom and was not valid (the layout clipped sideways), so font scaling is NOT tested.
