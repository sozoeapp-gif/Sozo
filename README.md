# Sozo

**Android test APKs** · [Build Customer and Driver for private testing](docs/SETUP.md#standalone-android-previews). Testers can install each APK directly. Both use Sozo-Dev and need internet access for sign-in and data.

**New developer? Start with [First day on Sozo](docs/NEW-DEVELOPER.md).** It covers Windows installation, GitHub access, local file locations, the Admin dashboard, Android builds and verification. Confirm the branch and commit with the team before installing.

**Manual extraction** · In [Admin → Verification](http://localhost:8093/?section=verification), choose **Copy for AI** to put the open submission’s labelled images, PDF pages and JSON prompt on the clipboard. Nothing is sent automatically. Use synthetic files in development. Choose **Import JSON** on a pending application, check the originals and save details. Driver D02 and D03 display approved details read-only. See the [manual extraction guide](docs/SETUP.md#manual-extraction).

**Driver review** · Open Driver setup → Review (D07) to check and submit saved documents. Open [Admin → Verification](http://localhost:8093/?section=verification) for A07–A11. The first driver opens automatically. Select a name to switch boards. Inspect up to five submitted files per row, expand any preview, then select **Accept** or **Needs fix** on each card. Send multiple fixes together. **History** shows earlier attempts. Reviewers with Drivers access see draft progress without the private files. Choose **All dates** for older drivers. Submitted files and decisions are private to the review workflow on Sozo-Dev. Use synthetic documents during development. See [review setup](docs/SETUP.md#driver-application-review).

In the Android Driver app, choose **Driver setup → Documents** to open D04–D06. The checklist follows the enabled Admin rules. Use the [native Driver build](docs/SETUP.md#driver-document-uploads) for PDF preview.

[Admin Documents](http://localhost:8093/?section=documents) configures Driver registration requirements in Sozo-Dev. Admin date filters and universal search start on **This month**, newest first within each category. Select **All dates** for earlier records. Search by permission to find roles that grant it. See [setup](docs/SETUP.md#driver-document-configuration) for access and testing.

[Team workflow and code review](CONTRIBUTING.md) · [Automated checks](.github/workflows/checks.yml)

Sozo connects customers, goods carriers and operations staff. Customer and Driver use Firebase for Google sign-in. Mobile booking and payment previews still use sample data.

Admin uses Supabase email and password. Authorized administrators can manage roles under Roles & permissions and create or suspend dashboard users under Administrators. The [dashboard](http://localhost:8093/) reads live Sozo-Dev accounts, roles and permissions. Do not show fictional records in the Admin app.

## Run the apps

Install Node.js 22.22.3 and npm 10.9.8 or compatible versions. From the repository root, run `npm ci` once, then start each app in its own terminal.

| App | Entry screen | Command | Local preview |
| --- | --- | --- | --- |
| Customer | S01 · Send a load | `npm run customer` | [Customer](http://localhost:8091) |
| Driver | S01 · Drive with Sozo | `npm run driver` | [Driver](http://localhost:8092) |
| Admin | S08 · Staff sign-in | `npm run admin` | [Sign in](http://localhost:8093) |

For Customer and Driver use [Android setup](docs/SETUP.md#s02-native-google-sign-in) and run `npm run check:mobile`. Verify the current screen on Sozo_Android. Browser testing is reserved for Admin. See the [current handoff](docs/HANDOFF.md).

**Get started** opens [Customer S02](http://localhost:8091/sign-in) or [Driver S02](http://localhost:8092/sign-in). Follow [Firebase setup](docs/SETUP.md#firebase-authentication) for local settings and Android builds. The signed-in screen shows a photo or initials, the name and email, Sign out and Switch account. Development previews remain available for [C01 Home](http://localhost:8091/?preview=home) and [D11 Work](http://localhost:8092/?preview=home).

After Google account selection, S04 checks the credential with Firebase. Retry reopens the chooser. Get help opens [S06 Account Help](docs/SETUP.md#s06-account-help) in both Android apps. Recover account opens [S07](docs/SETUP.md#s07-google-account-recovery), where Continue with Google hands recovery to Google. A restored Firebase session skips Welcome. Supabase checks the current profile and application status. Missing names go to S05. Returning customers reach C01 and new drivers reach D01. Account → Settings → Security lists Sozo logins. Sign out requires confirmation. Driver setup → Continue opens the offline Work screen without completing onboarding or granting permission to take jobs. See [mobile authentication](docs/SETUP.md#mobile-session-management) for the updated backend requirement. See [routing and limitations](docs/HANDOFF.md#mobile-session-routing).

## Explore the prototype

Open the [offline gallery](gallery/index.html) to review all 131 screens, [assets](gallery/index.html#assets) and the [guided walkthrough](gallery/index.html#flow). The gallery includes more flows than the working apps. Edit the prototype in `gallery-src/`, run `npm run build` to regenerate the HTML and `npm run preview` to serve it locally.

## Find your way around

| Location | Purpose |
| --- | --- |
| [apps](apps/) | Customer, Driver and Admin entry points |
| [packages](packages/) | Shared UI, [request handling](docs/SETUP.md#shared-requests), sample API data and types |
| [backend](backend/README.md) | Development database, migrations and access tests |
| [tests](tests/) | Workspace checks |
| [docs](docs/README.md) | Setup, decisions, roadmap and research |
| [design](design/REFERENCES.md) | Artwork, reference screens and visual reviews |
| [gallery-src](gallery-src/README.md) | Prototype source and regression checks |

Use [the roadmap](docs/ROADMAP.md) for milestones and [the tracker](docs/TRACKER.md) for individual screens. Keep credentials and private research out of Git.

### Account settings and staff access

Customer and Driver share S16–S18. Notification preferences stay on this device. Device permission controls open system settings. Push delivery and account deletion are pending. S08 uses hosted Supabase email and password. A confirmed Admin with a valid session and the `dashboard.view` permission can open the A01 account dashboard and sign out. There is no public signup, Google popup or second step. One Sozo-Dev Admin account is active. Chrome verified login, A01 after refresh, sign-out and S08 after refresh. See the [handoff](docs/HANDOFF.md) for verification status.

S15 Edit profile uses the [shared Sozo-Dev profile](backend/README.md#s15-profile-editing--deployed). Both apps read and edit the same account. Actual save and conflict scenarios still need verification.

S15 supports an optional private Sozo photo across Customer and Driver. Choose Change photo, review the preview and tap Save changes. This leaves the Google account photo unchanged. See [native setup](docs/SETUP.md#s15-and-s18-native-dependencies).
