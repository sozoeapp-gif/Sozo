import Constants from "expo-constants";

// Each app has its own Expo bundle. Resolve the brand once, including on
// routes without a session (cold start, recovery links and permission screens).
const customer = {
  page: "#F7FCF7",
  primary: "#40BB4B",
  pressed: "#36A842",
  soft: "#E4F5E6",
  accent: "#20783B",
  line: "#D8E7DC",
  outline: "#7C9082",
  tab: "#16442D",
};
const driver = {
  page: "#FFF6EF",
  primary: "#FF7C25",
  pressed: "#EE701C",
  soft: "#FFE6D1",
  accent: "#AF450A",
  line: "#EEDDD1",
  outline: "#9F8575",
  tab: "#653111",
};

export const isDriver = Constants.expoConfig?.slug === "sozo-driver";

export const colors = {
  ...(isDriver ? driver : customer),
  onPrimary: "#FFFFFF",
  ink: "#111923",
  muted: "#505966",
  surface: "#FFFFFF",
  error: "#952F22",
  success: "#22593E",
  disabled: "#69737A",
};
