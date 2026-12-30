export function signInMessage(error: unknown) {
  const code =
    typeof error === "object" && error && "code" in error
      ? String(error.code)
      : "";
  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
    case "SIGN_IN_CANCELLED":
    case "12501":
      return "";
    case "unsupported-factor":
      return "This account requires a different verification method. Contact your staff administrator.";
    case "auth/popup-blocked":
      return "Allow pop-ups for Sozo and try again.";
    case "auth/network-request-failed":
    case "7":
    case "NETWORK_ERROR":
      return "Check your connection and try again.";
    case "auth/user-disabled":
      return "This account is disabled. Contact support.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/account-exists-with-different-credential":
      return "Use the original sign-in method for this account.";
    case "PLAY_SERVICES_NOT_AVAILABLE":
      return "Update Google Play services and try again.";
    case "native-build":
      return "Open the Sozo Android build to sign in with Google.";
    case "config":
    case "10":
    case "DEVELOPER_ERROR":
    case "auth/invalid-api-key":
    case "auth/unauthorized-domain":
    case "auth/operation-not-allowed":
      return "Google sign-in is unavailable in this build.";
    default:
      return "Sign-in failed. Please try again.";
  }
}
