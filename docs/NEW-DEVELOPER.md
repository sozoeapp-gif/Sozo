# First day on Sozo

Use this guide on a Windows x64 laptop. For Admin only, complete steps 1–3 and 6. For Customer or Driver, also complete steps 4–5. To review the design alone, open [the gallery](../gallery/index.html) after cloning.

## 1. Get the right version

Ask Mubashir for an invitation to the [private repository](https://github.com/masoodimubashir/Sozo) and the branch and commit to use. Accept the invitation with your own GitHub account. The owner must push the intended version before a teammate can clone it. A running Sozo-Dev database does not include the app source code.

| Install | Where and why |
| --- | --- |
| [Git for Windows](https://git-scm.com/download/win) | Use the default Git Credential Manager for HTTPS sign-in. |
| [Node.js 22.22.3](https://nodejs.org/dist/v22.22.3/) | Choose the Windows x64 MSI. The working laptop uses npm 10.9.8. |
| [Chrome](https://www.google.com/chrome/) | Admin dashboard and its automated UI checks. |
| [VS Code](https://code.visualstudio.com/) | Optional editor. Open the entire Sozo folder. |

Open a new PowerShell window. Use a short folder path for Android builds. Replace the example branch if the team gives you another one. Use `main` for merged work.

```powershell
git --version
node -v
npm.cmd -v
New-Item -ItemType Directory -Force "$HOME\src" | Out-Null
Set-Location "$HOME\src"
git clone --branch dev/mubashir https://github.com/masoodimubashir/Sozo.git
Set-Location Sozo
git log -1 --oneline
git status -sb
```

Compare the commit with the one the team supplied. If it differs, check the branch with the owner before working. For an existing checkout, inspect local changes first and skip the clone. Create your own branch before editing.

```powershell
git switch -c feature/my-first-task
npm.cmd ci
```

Run all remaining commands from the folder containing the **root** `package-lock.json`. One install covers all three apps, shared packages, Expo, TypeScript, linting and testing. Run it again after pulling lockfile changes. No global Expo CLI, paid build service or local database is required.

## 2. Connect the apps you need

Request the **Sozo-Dev Supabase project URL and publishable key** from the project owner or the project's Connect panel. The apps use the same pair. Create one file per app using [the blank template](../.env.example). This example preserves existing files. Shorten the list for a single app.

```powershell
foreach ($app in 'admin','customer','driver') {
  $file = "apps/$app/.env.local"
  if (!(Test-Path $file)) { Copy-Item .env.example $file }
}
```

Edit each file locally. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Leave the Firebase web fallback lines empty for Admin and the native Android setup below. Restart the app servers after configuration changes.

| App | Local files relative to the repository | Access needed |
| --- | --- | --- |
| Admin | `apps/admin/.env.local` | Ask an authorized Admin to create your own dashboard login with the minimum required role. |
| Customer | `apps/customer/.env.local` and `apps/customer/google-services.json` | Customer Android registration and an authorized Google test account. |
| Driver | `apps/driver/.env.local` and `apps/driver/google-services.json` | Driver Android registration and an authorized Google test account. |

These local files are ignored by Git. Never copy another developer's signing key or password. Keep database passwords, service-role keys, Firebase service accounts and production files out of all client configuration. Use the existing hosted Sozo-Dev project. **Do not run migrations, reset the database or deploy functions to set up a laptop.**

## 3. Start Admin

```powershell
npm.cmd run admin
```

Open [Admin on port 8093](http://localhost:8093/). Sign in on S08 with your own staff email and password. Check that A01 loads and refresh works. Pages depend on your assigned permissions. An empty table can mean the default **This month** filter has no matches. Try **All dates**. Leave live user access and document rules unchanged.

## 4. Prepare Android once

Install [Temurin JDK 21](https://adoptium.net/temurin/releases/?version=21) with the JAVA_HOME and PATH options. Download the Windows [Android command-line tools](https://developer.android.com/studio#command-tools). Unzip them so the file below exists. Move the contents of the extracted `cmdline-tools` folder into `latest` if needed.

```text
%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat
```

In Windows **Environment Variables → User variables**, set `ANDROID_HOME` to your full SDK folder path, usually `%LOCALAPPDATA%\Android\Sdk`. Add these directories to the user Path, preserving existing entries. If Android Studio is installed, use its SDK folder instead.

- `%ANDROID_HOME%\cmdline-tools\latest\bin`
- `%ANDROID_HOME%\platform-tools`
- `%ANDROID_HOME%\emulator`

Open a new PowerShell window in the repository. Review the Android licence prompts yourself. Install the platform, build tools, native tools and emulator image used by the project. The emulator runs Android API 35 while the apps compile against API 37.

```powershell
java -version
Get-Command keytool, sdkmanager.bat, avdmanager.bat
sdkmanager.bat --licenses
sdkmanager.bat "platform-tools" "emulator" "platforms;android-36" "platforms;android-37.0" "build-tools;36.0.0" "build-tools;37.0.0" "ndk;27.1.12297006" "cmake;3.22.1" "system-images;android-35;google_apis;x86_64"
emulator.exe -accel-check
emulator.exe -list-avds
```

If acceleration is unavailable, check CPU virtualization and Windows Hypervisor Platform with the machine owner. If `Sozo_Android` is missing, create it once. Answer **no** when asked to customize the hardware profile.

```powershell
avdmanager.bat create avd -n Sozo_Android -k "system-images;android-35;google_apis;x86_64"
```

Create a personal **debug-only** certificate if missing. The standard Android debug defaults below match [the local build script](../scripts/android-debug.ps1). Never use this certificate for release builds.

```powershell
$store = "$HOME\.android\debug.keystore"
if (!(Test-Path $store)) {
  New-Item -ItemType Directory -Force "$HOME\.android" | Out-Null
  keytool -genkeypair -keystore $store -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
}
keytool -list -v -keystore $store -alias androiddebugkey -storepass android
```

Send only the **SHA-1 and SHA-256 fingerprints** to the Firebase project maintainer. Ask them to register your fingerprints on the relevant Android apps in [Firebase Sozo-Dev](https://console.firebase.google.com/project/sozo-dev-a6125/settings/general). Customer uses `app.sozo.customer` and Driver uses `app.sozo.driver`. Get the updated **google-services.json** for each app after registration and put it in the matching folder in step 2. The mobile configuration reads the Google client settings from that file.

## 5. Run Customer or Driver

Start one emulator in a separate terminal. Wait for the Android home screen.

```powershell
emulator.exe -avd Sozo_Android
```

Run `adb devices` in another terminal. Look for one emulator marked `device`. Start the chosen server, wait for Metro, then run its build command in another terminal. Build one app at a time.

| App | Server, keep running | First install or native rebuild |
| --- | --- | --- |
| Customer | `npm.cmd run customer` | `.\scripts\android-debug.ps1 customer` |
| Driver | `npm.cmd run driver` | `.\scripts\android-debug.ps1 driver` |

The script uses the Gradle wrapper, installs the x86_64 debug app and launches it. The first build downloads dependencies. Use the installed **Sozo Customer** or **Sozo Driver** app for Google sign-in and Driver PDF review. Expo Go can only preview limited screens. The script targets an emulator, so a physical Android phone needs a different build and installation path.

On later days restart the servers, reconnect the ports for installed apps and open their icons. TypeScript edits normally refresh automatically. Rebuild after changes to native packages, Firebase registration files or the Driver PDF module.

```powershell
adb -e reverse tcp:8091 tcp:8091
adb -e reverse tcp:8092 tcp:8092
```

Check S01 → S02 Google sign-in with a development account. A restored session may skip S01. Confirm Customer reaches its profile or home and Driver reaches setup or work. Use synthetic files only. See [screen checks](SETUP.md#s02-native-google-sign-in) for more.

## 6. Verify and start work

| Check | Command or action |
| --- | --- |
| Code, formatting, types and isolated tests | `npm.cmd run check:mobile` from the root, no emulator needed |
| Shared development connection | `npm.cmd run check:backend` only when all three environment files are configured |
| Admin interactions | With Chrome installed and Admin running, use `node --test tests/adminFeedback.test.cjs` for isolated responses |
| Missing Google sign-in or developer error | Check app package, debug fingerprint and updated JSON, then restart Metro and rebuild |
| Metro cannot connect | Check the server port and repeat the matching `adb -e reverse` command |
| Repository unavailable | Confirm your invitation, signed-in GitHub identity and branch with the owner |

Stop servers with Ctrl+C. Check `git status --short` before committing. Follow [team review steps](../CONTRIBUTING.md) and read [the latest handoff](HANDOFF.md). Share your branch, commit, checks completed and any blockers without credentials.
