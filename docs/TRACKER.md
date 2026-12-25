# Sozo development checklist

[Roadmap](ROADMAP.md) · [Interaction rules](prototype/APP-LOGIC.md) · [Original inventory](prototype/SCREEN-OVERVIEW.md)

All entries start pending for the new application. Check each once after implementation, tests and review. Add the pull request and test evidence beside the item. Use the corresponding screen ID in GitHub. P01 sets up the workspace. P09 and P10 cover pilot and launch decisions.

## P01 · Workspace and Android setup

- [x] Combined the three app entries, shared packages, backend folders, tests and gallery under the Sozo root. See [setup](SETUP.md) and [handoff](HANDOFF.md). C01, D11 and A01 remain partial.

- [x] On the Windows development laptop, standalone Android Emulator 37.3.10 passed the WHPX acceleration check. The **Sozo Android** desktop shortcut launched `Sozo_Android` (Pixel 5, Android 15, Google APIs, 2 cores, 2 GB RAM). ADB confirmed boot completion and the Android home screen. The shortcut skips saving a memory snapshot to conserve disk space. Installed apps and their data persist.
- [x] Ran the separate sibling `Sozo-Expo-Test` TypeScript sample with Expo SDK 58 and Expo Go 58.0.7 on Sozo_Android. Fast Refresh changed the orange search card to citron within 585 ms including screen capture. Three helpers and ₹750 persisted. TypeScript and ESLint passed.
- To repeat, open **Sozo Android**, run `adb -e reverse tcp:8081 tcp:8081` with only this emulator connected, then run `npx expo start --localhost --go --port 8081` in the sample folder. Open `exp://127.0.0.1:8081` in Expo Go. Edit `App.tsx` and save.
- First local Android bundle took 3.55 s. Expo Go used about 202 MiB PSS. Spaced taps showed 12 delayed frames out of 202 (median 17 ms, p95 22 ms). Rapid taps gave inconsistent counts and poor timing. Repeat under controlled conditions in a release build before drawing conclusions about production. Team phone tests remain pending.

## P02 · Access and settings

- [ ] [S01 · Welcome](../gallery/index.html#role=customer&id=S01&focus=1) — Dev 1 with shared review
- [ ] [S02 · Google sign-in](../gallery/index.html#role=customer&id=S02&focus=1) — Dev 1 with shared review
- [ ] [S03 · Account selection](../gallery/index.html#role=customer&id=S03&focus=1) — Dev 1 with shared review
- [ ] [S04 · Sign-in return](../gallery/index.html#role=customer&id=S04&focus=1) — Dev 1 with shared review
- [ ] [S05 · Confirm profile](../gallery/index.html#role=customer&id=S05&focus=1) — Dev 1 with shared review
- [ ] [S06 · Account help](../gallery/index.html#role=customer&id=S06&focus=1) — Dev 1 with shared review
- [ ] [S07 · Provider recovery](../gallery/index.html#role=customer&id=S07&focus=1) — Dev 1 with shared review
- [ ] [S08 · Admin sign-in](../gallery/index.html#role=admin&id=S08&focus=1) — Dev 3 with shared review
- [ ] [S09 · Staff verification](../gallery/index.html#role=admin&id=S09&focus=1) — Dev 3 with shared review
- [ ] [S10 · Access restricted](../gallery/index.html#role=admin&id=S10&focus=1) — Dev 3 with shared review
- [ ] [S11 · Session expired](../gallery/index.html#role=customer&id=S11&focus=1) — Dev 3 with shared review
- [ ] [S14 · Account](../gallery/index.html#role=customer&id=S14&focus=1) — Dev 1 with shared review
- [ ] [S15 · Edit profile](../gallery/index.html#role=customer&id=S15&focus=1) — Dev 1 with shared review
- [ ] [S16 · Settings](../gallery/index.html#role=customer&id=S16&focus=1) — Dev 1 with shared review
- [ ] [S17 · Notification preferences](../gallery/index.html#role=customer&id=S17&focus=1) — Dev 2 with shared review
- [ ] [S18 · Location and privacy](../gallery/index.html#role=customer&id=S18&focus=1) — Dev 2 with shared review
- [ ] [S19 · Security and sessions](../gallery/index.html#role=customer&id=S19&focus=1) — Dev 3 with shared review
- [ ] [S20 · Sign out](../gallery/index.html#role=customer&id=S20&focus=1) — Dev 3 with shared review
- [ ] [A27 · Configuration](../gallery/index.html#role=admin&id=A27&focus=1) — Dev 3
- [ ] [A28 · Vehicles and units](../gallery/index.html#role=admin&id=A28&focus=1) — Dev 3
- [ ] [A29 · Document requirements](../gallery/index.html#role=admin&id=A29&focus=1) — Dev 3
- [ ] [A30 · Booking rules](../gallery/index.html#role=admin&id=A30&focus=1) — Dev 3
- [ ] [A31 · Payment methods](../gallery/index.html#role=admin&id=A31&focus=1) — Dev 3
- [ ] [A32 · Notification templates](../gallery/index.html#role=admin&id=A32&focus=1) — Dev 3
- [ ] [A33 · Role permissions](../gallery/index.html#role=admin&id=A33&focus=1) — Dev 3
- [ ] [A34 · Audit log](../gallery/index.html#role=admin&id=A34&focus=1) — Dev 3

## P03 · Driver approval

- [ ] [D01 · Driver registration](../gallery/index.html#role=driver&id=D01&focus=1) — Dev 2
- [ ] [D02 · Driver details](../gallery/index.html#role=driver&id=D02&focus=1) — Dev 2
- [ ] [D03 · Vehicle details](../gallery/index.html#role=driver&id=D03&focus=1) — Dev 2
- [ ] [D04 · Document checklist](../gallery/index.html#role=driver&id=D04&focus=1) — Dev 2
- [ ] [D05 · Add document](../gallery/index.html#role=driver&id=D05&focus=1) — Dev 2
- [ ] [D06 · Preview document](../gallery/index.html#role=driver&id=D06&focus=1) — Dev 2
- [ ] [D07 · Review application](../gallery/index.html#role=driver&id=D07&focus=1) — Dev 2
- [ ] [D08 · Pending approval](../gallery/index.html#role=driver&id=D08&focus=1) — Dev 2
- [ ] [D09 · Corrections](../gallery/index.html#role=driver&id=D09&focus=1) — Dev 2
- [ ] [D10 · Application decision](../gallery/index.html#role=driver&id=D10&focus=1) — Dev 2
- [ ] [D40 · Vehicle renewals](../gallery/index.html#role=driver&id=D40&focus=1) — Dev 2
- [ ] [A03 · Customers](../gallery/index.html#role=admin&id=A03&focus=1) — Dev 3
- [ ] [A04 · Customer record](../gallery/index.html#role=admin&id=A04&focus=1) — Dev 3
- [ ] [A05 · Drivers](../gallery/index.html#role=admin&id=A05&focus=1) — Dev 3
- [ ] [A06 · Driver record](../gallery/index.html#role=admin&id=A06&focus=1) — Dev 3
- [ ] [A07 · Verification queue](../gallery/index.html#role=admin&id=A07&focus=1) — Dev 3
- [ ] [A08 · Application review](../gallery/index.html#role=admin&id=A08&focus=1) — Dev 3
- [ ] [A09 · File review](../gallery/index.html#role=admin&id=A09&focus=1) — Dev 3
- [ ] [A10 · Driver decision](../gallery/index.html#role=admin&id=A10&focus=1) — Dev 3
- [ ] [A11 · Review history](../gallery/index.html#role=admin&id=A11&focus=1) — Dev 3

## P04 · Supply and discovery

- [ ] [C01 · Customer home](../gallery/index.html#role=customer&id=C01&focus=1) — Dev 1
- [ ] [C02 · Pickup search](../gallery/index.html#role=customer&id=C02&focus=1) — Dev 1
- [ ] [C03 · Confirm pickup](../gallery/index.html#role=customer&id=C03&focus=1) — Dev 1
- [ ] [C04 · Destination and receiver](../gallery/index.html#role=customer&id=C04&focus=1) — Dev 1
- [ ] [C05 · Load details](../gallery/index.html#role=customer&id=C05&focus=1) — Dev 1
- [ ] [C06 · Vehicle and help](../gallery/index.html#role=customer&id=C06&focus=1) — Dev 1
- [ ] [C07 · Pickup time](../gallery/index.html#role=customer&id=C07&focus=1) — Dev 1
- [ ] [C08 · Carrier results](../gallery/index.html#role=customer&id=C08&focus=1) — Dev 1
- [ ] [C09 · Search filters](../gallery/index.html#role=customer&id=C09&focus=1) — Dev 1
- [ ] [C10 · Listing detail](../gallery/index.html#role=customer&id=C10&focus=1) — Dev 1
- [ ] [D11 · Work dashboard](../gallery/index.html#role=driver&id=D11&focus=1) — Dev 2
- [ ] [D12 · Routes](../gallery/index.html#role=driver&id=D12&focus=1) — Dev 2
- [ ] [D13 · Route editor](../gallery/index.html#role=driver&id=D13&focus=1) — Dev 2
- [ ] [D14 · Route preview](../gallery/index.html#role=driver&id=D14&focus=1) — Dev 2
- [ ] [D15 · Availability](../gallery/index.html#role=driver&id=D15&focus=1) — Dev 2
- [ ] [D16 · Listings](../gallery/index.html#role=driver&id=D16&focus=1) — Dev 2
- [ ] [D17 · Choose route and vehicle](../gallery/index.html#role=driver&id=D17&focus=1) — Dev 2
- [ ] [D18 · Listing terms](../gallery/index.html#role=driver&id=D18&focus=1) — Dev 2
- [ ] [D19 · Publish review](../gallery/index.html#role=driver&id=D19&focus=1) — Dev 2
- [ ] [D20 · Listing and requests](../gallery/index.html#role=driver&id=D20&focus=1) — Dev 2
- [ ] [D21 · Listing controls](../gallery/index.html#role=driver&id=D21&focus=1) — Dev 2
- [ ] [A12 · Listings and requests](../gallery/index.html#role=admin&id=A12&focus=1) — Dev 3
- [ ] [A13 · Listing review](../gallery/index.html#role=admin&id=A13&focus=1) — Dev 3
- [ ] [A14 · Moderation](../gallery/index.html#role=admin&id=A14&focus=1) — Dev 3
- [ ] [A15 · Routes](../gallery/index.html#role=admin&id=A15&focus=1) — Dev 3
- [ ] [A16 · Route detail](../gallery/index.html#role=admin&id=A16&focus=1) — Dev 3

## P05 · Booking and quotes

- [ ] [C11 · Post a load](../gallery/index.html#role=customer&id=C11&focus=1) — Dev 1
- [ ] [C12 · Review request](../gallery/index.html#role=customer&id=C12&focus=1) — Dev 1
- [ ] [C13 · Waiting for response](../gallery/index.html#role=customer&id=C13&focus=1) — Dev 1
- [ ] [C14 · Compare quotes](../gallery/index.html#role=customer&id=C14&focus=1) — Dev 1
- [ ] [C15 · Quote detail](../gallery/index.html#role=customer&id=C15&focus=1) — Dev 1
- [ ] [C16 · Final confirmation](../gallery/index.html#role=customer&id=C16&focus=1) — Dev 1
- [ ] [C17 · Driver assigned](../gallery/index.html#role=customer&id=C17&focus=1) — Dev 1
- [ ] [C27 · Orders](../gallery/index.html#role=customer&id=C27&focus=1) — Dev 1
- [ ] [C28 · Order detail](../gallery/index.html#role=customer&id=C28&focus=1) — Dev 1
- [ ] [C29 · Edit request](../gallery/index.html#role=customer&id=C29&focus=1) — Dev 1
- [ ] [C30 · Cancel request](../gallery/index.html#role=customer&id=C30&focus=1) — Dev 1
- [ ] [C31 · Repeat booking](../gallery/index.html#role=customer&id=C31&focus=1) — Dev 1
- [ ] [D22 · Find jobs](../gallery/index.html#role=driver&id=D22&focus=1) — Dev 2
- [ ] [D23 · Load detail](../gallery/index.html#role=driver&id=D23&focus=1) — Dev 2
- [ ] [D24 · Quote editor](../gallery/index.html#role=driver&id=D24&focus=1) — Dev 2
- [ ] [D25 · Offer status](../gallery/index.html#role=driver&id=D25&focus=1) — Dev 2
- [ ] [D26 · Incoming request](../gallery/index.html#role=driver&id=D26&focus=1) — Dev 2
- [ ] [D27 · Respond to request](../gallery/index.html#role=driver&id=D27&focus=1) — Dev 2
- [ ] [D28 · Jobs](../gallery/index.html#role=driver&id=D28&focus=1) — Dev 2
- [ ] [D29 · Assigned job](../gallery/index.html#role=driver&id=D29&focus=1) — Dev 2
- [ ] [A17 · Booking queue](../gallery/index.html#role=admin&id=A17&focus=1) — Dev 3
- [ ] [A18 · Booking control](../gallery/index.html#role=admin&id=A18&focus=1) — Dev 3
- [ ] [A19 · Reassignment](../gallery/index.html#role=admin&id=A19&focus=1) — Dev 3

## P06 · Trip execution

- [ ] [C18 · Pickup handover](../gallery/index.html#role=customer&id=C18&focus=1) — Dev 1
- [ ] [C19 · Active tracking](../gallery/index.html#role=customer&id=C19&focus=1) — Dev 1
- [ ] [C20 · Delivery instructions](../gallery/index.html#role=customer&id=C20&focus=1) — Dev 1
- [ ] [C21 · Delivery complete](../gallery/index.html#role=customer&id=C21&focus=1) — Dev 1
- [ ] [D30 · Arrive at pickup](../gallery/index.html#role=driver&id=D30&focus=1) — Dev 2
- [ ] [D31 · Pickup verification](../gallery/index.html#role=driver&id=D31&focus=1) — Dev 2
- [ ] [D32 · In transit](../gallery/index.html#role=driver&id=D32&focus=1) — Dev 2
- [ ] [D33 · Verify delivery](../gallery/index.html#role=driver&id=D33&focus=1) — Dev 2
- [ ] [D34 · Delivery outcome](../gallery/index.html#role=driver&id=D34&focus=1) — Dev 2
- [ ] [D35 · Trip exception](../gallery/index.html#role=driver&id=D35&focus=1) — Dev 2
- [ ] [A20 · Live trips](../gallery/index.html#role=admin&id=A20&focus=1) — Dev 3
- [ ] [A21 · Trip events](../gallery/index.html#role=admin&id=A21&focus=1) — Dev 3
- [ ] [A22 · Exception resolution](../gallery/index.html#role=admin&id=A22&focus=1) — Dev 3

## P07 · Money and receipts

- [ ] [C22 · Choose payment](../gallery/index.html#role=customer&id=C22&focus=1) — Dev 1
- [ ] [C23 · Confirm payment](../gallery/index.html#role=customer&id=C23&focus=1) — Dev 1
- [ ] [C24 · Payment status](../gallery/index.html#role=customer&id=C24&focus=1) — Dev 1
- [ ] [C25 · Receipt](../gallery/index.html#role=customer&id=C25&focus=1) — Dev 1
- [ ] [C26 · Rate delivery](../gallery/index.html#role=customer&id=C26&focus=1) — Dev 1
- [ ] [C32 · Payment issue](../gallery/index.html#role=customer&id=C32&focus=1) — Dev 1
- [ ] [D36 · Record collection](../gallery/index.html#role=driver&id=D36&focus=1) — Dev 2
- [ ] [D37 · Payment outcome](../gallery/index.html#role=driver&id=D37&focus=1) — Dev 2
- [ ] [D38 · Earnings](../gallery/index.html#role=driver&id=D38&focus=1) — Dev 2
- [ ] [D39 · Transaction](../gallery/index.html#role=driver&id=D39&focus=1) — Dev 2
- [ ] [A23 · Payment ledger](../gallery/index.html#role=admin&id=A23&focus=1) — Dev 3
- [ ] [A24 · Payment record](../gallery/index.html#role=admin&id=A24&focus=1) — Dev 3
- [ ] [A25 · Reconcile](../gallery/index.html#role=admin&id=A25&focus=1) — Dev 3
- [ ] [A26 · Earnings summary](../gallery/index.html#role=admin&id=A26&focus=1) — Dev 3

## P08 · Communications and operations

- [ ] [S12 · Notifications](../gallery/index.html#role=customer&id=S12&focus=1) — Dev 2 with shared review
- [ ] [S13 · Notification detail](../gallery/index.html#role=customer&id=S13&focus=1) — Dev 2 with shared review
- [ ] [S21 · Help](../gallery/index.html#role=customer&id=S21&focus=1) — Dev 3 with shared review
- [ ] [S22 · Report issue](../gallery/index.html#role=customer&id=S22&focus=1) — Dev 3 with shared review
- [ ] [S23 · Issue status](../gallery/index.html#role=customer&id=S23&focus=1) — Dev 3 with shared review
- [ ] [A01 · Operations dashboard](../gallery/index.html#role=admin&id=A01&focus=1) — Dev 3
- [ ] [A02 · Alerts](../gallery/index.html#role=admin&id=A02&focus=1) — Dev 3
- [ ] [A35 · Issues](../gallery/index.html#role=admin&id=A35&focus=1) — Dev 3
- [ ] [A36 · Issue resolution](../gallery/index.html#role=admin&id=A36&focus=1) — Dev 3
