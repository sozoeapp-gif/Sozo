const { withAndroidStyles } = require("expo/config-plugins");

module.exports = (config) =>
  withAndroidStyles(config, (mod) => {
    const theme = mod.modResults.resources.style.find(
      (style) => style.$.name === "Theme.App.SplashScreen",
    );
    const launch = {
      "android:windowBackground": "@android:color/black",
      "android:windowSplashScreenBackground": "@android:color/black",
      "android:windowSplashScreenAnimatedIcon": "@android:color/transparent",
    };
    theme.item = [
      ...(theme.item ?? []).filter((item) => !(item.$.name in launch)),
      ...Object.entries(launch).map(([name, value]) => ({
        $: { name },
        _: value,
      })),
    ];
    return mod;
  });
