# Sozo app setup

Run commands from the Sozo repository root. The apps and prototype share one npm workspace. Node 22.22.3, npm 10.9.8, Expo SDK 58, Expo Router and TypeScript. Run `npm ci` in the root, then use a separate terminal for each command. No credentials required.

| Owner | Screen | Command | Preview |
| --- | --- | --- | --- |
| Developer 1 | C01 Home | `npm run customer` | [Customer](http://localhost:8091) |
| Developer 2 | D11 Work | `npm run driver` | [Driver](http://localhost:8092) |
| Developer 3 | A01 Operations | `npm run admin` | [Web dashboard](http://localhost:8093) |

Open **Sozo Android** and wait for the home screen. Use Expo Go 58 on the single emulator. Repeat the port connections after restarting Android.

```powershell
adb -e reverse tcp:8091 tcp:8091
adb -e reverse tcp:8092 tcp:8092
adb -e shell am start -a android.intent.action.VIEW -d exp://127.0.0.1:8091 host.exp.exponent
```

Use 8092 in the last command for Driver. Save edits in app/index.tsx for Fast Refresh. Restart Metro after entry changes. Stop each server with Ctrl+C.

Run `npm run typecheck` for static checks. Start all three servers and run `npm run check` with Chrome installed for TypeScript and browser tests. Temporary screenshots go to Windows TEMP.

See [handoff](HANDOFF.md), [design](DESIGN.md) and [backend](../backend/README.md).
