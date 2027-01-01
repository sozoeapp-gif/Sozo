param(
  [Parameter(Mandatory)]
  [ValidateSet('customer','driver')]
  [string]$App,
  [switch]$VerifyOnly
)
# Private Sozo-Dev testing only. Does not install, publish or change any account.
$ErrorActionPreference = 'Stop'
$App = $App.ToLowerInvariant()
$root = Split-Path $PSScriptRoot -Parent
$name = 'Sozo-' + $App.Substring(0,1).ToUpperInvariant() + $App.Substring(1)
$tools = Join-Path $env:ANDROID_HOME 'build-tools/37.0.0'
$package = "app.sozo.$App"
$abis = @('arm64-v8a','armeabi-v7a','x86_64')
$oldMode = $env:NODE_ENV
$oldTelemetry = $env:EXPO_NO_TELEMETRY
$oldParallel = $env:CMAKE_BUILD_PARALLEL_LEVEL
Push-Location "$root/apps/$App"
try {
  $env:NODE_ENV = 'production'
  $env:EXPO_NO_TELEMETRY = '1'
  $env:CMAKE_BUILD_PARALLEL_LEVEL = '3'
  $google = Get-Content google-services.json -Raw | ConvertFrom-Json
  $client = $google.client | Where-Object { $_.client_info.android_client_info.package_name -eq $package }
  if (!$client -or !(Test-Path "$HOME/.android/debug.keystore")) { throw 'Missing local Firebase client or test signing key.' }
  if (!$VerifyOnly) {
    node ../../node_modules/expo/bin/cli prebuild --no-clean --no-install --platform android
    if ($LASTEXITCODE) { throw 'Expo native setup failed.' }
  }
  Set-Location android
  if (!$VerifyOnly) {
    & .\gradlew.bat :app:assemblePreview --init-script "$PSScriptRoot/android-paths.gradle" --init-script "$PSScriptRoot/android-preview.gradle" --max-workers=3 --console=plain "-PreactNativeArchitectures=$($abis -join ',')"
    if ($LASTEXITCODE) { throw 'Preview build failed.' }
  }
  $apk = (Resolve-Path 'app/build/outputs/apk/preview/app-preview.apk').Path
  $signing = & "$tools/apksigner.bat" verify --print-certs $apk
  if ($LASTEXITCODE) { throw 'Invalid APK signature.' }
  $fingerprint = [regex]::Match(($signing -join "`n"),'SHA-1 digest: ([a-fA-F0-9]{40})').Groups[1].Value
  if (!$fingerprint -or $fingerprint -notin $client.oauth_client.android_info.certificate_hash) { throw 'APK signer is not registered for this app in Firebase.' }
  $manifest = & "$tools/aapt.exe" dump badging $apk
  if ($LASTEXITCODE -or !($manifest -like "package: name='$package' *") -or ($manifest -match 'application-debuggable')) { throw 'Unexpected or debuggable Android package.' }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $zip = [IO.Compression.ZipFile]::OpenRead($apk)
  try {
    foreach ($abi in $abis) {
      if (!$zip.GetEntry("lib/$abi/libreactnative.so") -or !$zip.GetEntry("lib/$abi/libhermesvm.so")) { throw "Missing Android runtime for $abi." }
    }
    if ($zip.Entries.FullName -match '(?i)(^|/)(\.env(\..*)?|.*\.(keystore|jks|pem|p12)|service-account.*\.json)$') { throw 'Unexpected private file in APK.' }
    $reader = [IO.StreamReader]::new($zip.GetEntry('assets/app.config').Open())
    try { $config = $reader.ReadToEnd() | ConvertFrom-Json } finally { $reader.Dispose() }
    if ($config.android.package -ne $package -or !$config.extra.firebase.webClientId -or $config.extra.firebase.projectId -ne $google.project_info.project_id) { throw 'Wrong embedded Expo or Firebase configuration.' }
    $bundle = $zip.GetEntry('assets/index.android.bundle')
    if (!$bundle -or $bundle.Length -lt 100000) { throw 'Missing standalone app bundle.' }
    $reader = [IO.StreamReader]::new($bundle.Open(), [Text.Encoding]::ASCII)
    try { $code = $reader.ReadToEnd() } finally { $reader.Dispose() }
    $settings = Get-Content ../.env.local | Where-Object { $_ -match '^EXPO_PUBLIC_SUPABASE_(URL|PUBLISHABLE_KEY)=' }
    if ($settings.Count -ne 2) { throw 'Missing public Supabase configuration.' }
    foreach ($line in $settings) {
      $value = ($line -split '=',2)[1].Trim().Trim('"').Trim("'")
      if (!$value -or !$code.Contains($value)) { throw 'Missing embedded public Supabase configuration.' }
    }
  } finally { $zip.Dispose() }
  $folder = New-Item -Path "$root/private/Android-APKs" -ItemType Directory -Force
  $output = Join-Path $folder.FullName "$name.apk"
  Copy-Item -LiteralPath $apk -Destination $output
  if ((Get-FileHash $apk).Hash -ne (Get-FileHash $output).Hash) { throw 'APK copy differs from the build.' }
  $manifest | Select-String '^(package:|sdkVersion:|application-label:|native-code:)'
  Get-Item $output | Select-Object FullName, Length
} finally {
  Pop-Location
  $env:NODE_ENV = $oldMode
  $env:EXPO_NO_TELEMETRY = $oldTelemetry
  $env:CMAKE_BUILD_PARALLEL_LEVEL = $oldParallel
}
