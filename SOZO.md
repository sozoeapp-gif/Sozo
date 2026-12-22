# Sozo

Sozo helps customers and drivers agree on vehicle fit, loading help at both ends, timing and price before moving goods. The interface uses **Sozo**. Earlier product research calls the project **Carriage**.

**Current stage** · Offline prototype for design review. Open [the gallery](gallery/index.html) in a browser, or follow the [development guide](PROJECT-GUIDE.md) to run a local server.

## Review a booking

Open **Try flow** in one browser tab and use fictional details. Request a truck as a customer. Switch to the driver, submit the sample documents, then review them as an admin. Return to the driver to go online and respond to the request.

Try a counteroffer and check that the customer must accept it. Use separate codes for pickup and delivery. After the customer reports paying cash, check that earnings change only when the driver confirms receipt.

## What works today

| Area | Coverage |
| --- | --- |
| [Screen map](SOZO-SCREEN-OVERVIEW.md) | 131 unique previews across 23 shared and sign-in screens, 32 customer screens, 40 driver screens and 36 admin screens |
| [Guided demo](gallery-src/README.md) | One local booking, driver approval and correction, a counteroffer, simulated tracking, handover and cash confirmation |
| [Source](gallery-src/) | The build embeds the interface and [scene artwork](design/art/) in a single portable HTML file |

The gallery uses sample data and browser storage. Git synchronizes project files only. Accounts, private uploads, dispatch, GPS, payments and shared booking state still need live services. There is no production deployment.

## Where to make changes

- Start with the [source map and setup](PROJECT-GUIDE.md). Edit `gallery-src/`, rebuild and review `gallery/index.html` alongside the source.
- Use [screen IDs](SOZO-SCREEN-OVERVIEW.md) to report issues. Check the [interaction rules](SOZO-APP-LOGIC.md) for expected behavior and the [design brief](DESIGN.md) for visual decisions.
- Treat the [technical plan](SOZO-TECHNICAL-PLAN.md) and [pilot proposal](SOZO-PILOT.md) as planning documents. Keep real participant data and third-party reference screenshots outside version control.

## Progress

| Date | Change | Verification |
| --- | --- | --- |
| 2026-12-21 | Existing gallery and walkthrough documented | [Screen overview](SOZO-SCREEN-OVERVIEW.md) and [review notes](design/review/README.md) |
| 2026-12-22 | Prepared the first Git snapshot, pinned the gallery build and updated the Windows setup guide | Clean build matched the saved HTML byte for byte. Booking and guided journey checks passed in Chrome at 320 × 568, 390 × 844 and 1440 × 900. |

**Next review** · Walk through a booking on a small phone. Record the screen ID, expected result and actual result for each issue. Decide which workflow needs shared state first.

Update this log when a milestone changes what someone can run, review or test. Record what changed, how it was checked and what remains open.
