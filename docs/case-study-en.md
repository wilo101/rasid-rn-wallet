# Rasid: a wallet app in React Native

Personal build by Abdelrahman Walaa. Not a client project.

**Goal.** Design and build a clean wallet app end to end: balance, send, add money, pay bills, wallet history, cards, QR pay and a profile. The visual direction was inspired by a public wallet UI concept (see CREDITS.md). Names, figures, copy, avatars, icons, backgrounds and card art are my own or openly licensed.

**What I built.** Home (balance, limit, quick actions, recent transactions), Send Money with keypad and a swipe-to-confirm sheet, Add Money, Pay Bills, Wallet list with filters and a 7-day chart, Cards (freeze, monthly limit), QR Pay, Profile, notifications and About.

**Behaviour covered by tests.** Keypad rules, amount maths, validation (zero, balance, monthly limit, frozen card, top-up cap), day grouping, month spending, send/add/bill flows through the real screens, hide balance, freeze, and data restored after restart. 37 Jest tests in total.

**Small screens.** Send and Add Money scroll on screens shorter than 720px. Layout was checked in a web render at 390x844, 360x640 and 320x568.

**Motion.** Screen transitions, keypad press scale, the sheet and the swipe knob are my own.

**Credit.** Design inspiration: see CREDITS.md. Implementation: Abdelrahman Walaa.
