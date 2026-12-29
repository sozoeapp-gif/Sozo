param(
  [Parameter(Mandatory)]
  [ValidateSet('customer','driver')]
  [string]$App
)
$ErrorActionPreference='Stop'
$port=if ($App -eq 'customer') {8091} else {8092}
$env:NODE_ENV='development'
$env:EXPO_NO_TELEMETRY='1'
$store=Join-Path $HOME '.android/debug.keystore'
Push-Location "$PSScriptRoot/../apps/$App"
try {
  if (!(Test-Path $store) -or !(Test-Path 'google-services.json')) {
    throw 'Register your Android debug key in Firebase and download google-services.json first.'
  }
  node ../../node_modules/expo/bin/cli prebuild --no-clean --no-install --platform android
  if ($LASTEXITCODE) { throw 'Expo prebuild failed.' }
  Set-Location android
  $gradle=if($env:SOZO_GRADLE_HOME){Join-Path $env:SOZO_GRADLE_HOME 'bin/gradle.bat'}else{'.\gradlew.bat'}
  # Debug builds only. Use the same local debug certificate registered with Google.
  & $gradle :app:assembleDebug --init-script "$PSScriptRoot/android-paths.gradle" --max-workers=3 --console=plain -PreactNativeArchitectures=x86_64 `
    "-PreactNativeDevServerPort=$port" "-Pandroid.injected.signing.store.file=$store" `
    '-Pandroid.injected.signing.store.password=android' '-Pandroid.injected.signing.key.alias=androiddebugkey' `
    '-Pandroid.injected.signing.key.password=android'
  if ($LASTEXITCODE) { throw 'Android build failed.' }
  adb -e reverse "tcp:$port" "tcp:$port"
  if ($LASTEXITCODE) { throw 'Start one Android emulator.' }
  adb -e install -r app/build/outputs/apk/debug/app-debug.apk
  if ($LASTEXITCODE) { throw 'APK installation failed.' }
  $package="app.sozo.$App"
  $prefs="shared_prefs/${package}_preferences.xml"
  adb -e shell run-as $package mkdir -p shared_prefs
  adb -e shell run-as $package test -e $prefs
  if ($LASTEXITCODE -ne 0) {
    ('<map><string name="debug_http_host">127.0.0.1:' + $port + '</string></map>') |
      adb -e shell "run-as $package sh -c 'cat > $prefs'"
    if ($LASTEXITCODE) { throw 'Could not set the local Metro address.' }
  }
  adb -e shell am start -n "app.sozo.$App/.MainActivity"
  if ($LASTEXITCODE) { throw 'App launch failed.' }
} finally {
  Pop-Location
}
