const { mkdir, writeFile } = require("node:fs/promises");
const path = require("node:path");
const {
  withAndroidColors,
  withAndroidStyles,
  withDangerousMod,
  withMainActivity,
} = require("expo/config-plugins");
const {
  mergeContents,
} = require("@expo/config-plugins/build/utils/generateCode");
const parcel = require("../apps/launchParcel.json");

// Android 12+ puts the icon in a 288dp square. Keep the same parcel at
// the same scale in the activity window while React and WebView start.
const icon = `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="288dp" android:height="288dp"
    android:viewportWidth="288" android:viewportHeight="288">
  <group android:translateX="144" android:translateY="144">
    <path android:fillColor="#FFFFFF" android:fillType="evenOdd" android:pathData="${parcel.path}" />
  </group>
</vector>`;
const background = `<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
  <item android:drawable="@color/sozo_launch_color" />
  <item android:drawable="@drawable/sozo_parcel" android:gravity="center" />
</layer-list>`;

function setItems(styles, name, values) {
  const theme = styles.find((style) => style.$.name === name);
  theme.item = [
    ...(theme.item ?? []).filter((item) => !(item.$.name in values)),
    ...Object.entries(values).map(([name, value]) => ({
      $: { name },
      _: value,
    })),
  ];
}

module.exports = (config) => {
  const launchColor = config.splash.backgroundColor;
  config = withAndroidColors(config, (mod) => {
    const resources = mod.modResults.resources;
    resources.color = [
      ...(resources.color ?? []).filter(
        (entry) => entry.$.name !== "sozo_launch_color",
      ),
      { $: { name: "sozo_launch_color" }, _: launchColor },
    ];
    return mod;
  });
  // The system normally fades its icon out before revealing our identical
  // window drawable. Swap them directly to keep the parcel in place.
  config = withMainActivity(config, (mod) => {
    mod.modResults.contents = mergeContents({
      src: mod.modResults.contents,
      tag: "sozo-splash-exit",
      anchor: /super\.onCreate\(/,
      offset: 1,
      comment: "//",
      newSrc: `    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      splashScreen.setOnExitAnimationListener { it.remove() }
    }`,
    }).contents;
    return mod;
  });
  config = withDangerousMod(config, [
    "android",
    async (mod) => {
      const dir = path.join(
        mod.modRequest.platformProjectRoot,
        "app/src/main/res/drawable",
      );
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, "sozo_parcel.xml"), icon);
      await writeFile(path.join(dir, "sozo_launch.xml"), background);
      return mod;
    },
  ]);
  return withAndroidStyles(config, (mod) => {
    const styles = mod.modResults.resources.style;
    const window = { "android:windowBackground": "@drawable/sozo_launch" };
    setItems(styles, "AppTheme", window);
    setItems(styles, "Theme.App.SplashScreen", {
      ...window,
      "android:windowSplashScreenBackground": "@color/sozo_launch_color",
      "android:windowSplashScreenAnimatedIcon": "@drawable/sozo_parcel",
    });
    return mod;
  });
};
