export type HelpPage = "S06" | "S07" | "S21";
export type HelpAction = "back" | "recover" | "support" | "retry" | "login";

export function helpDestination(
  page: HelpPage,
  action: HelpAction,
): HelpPage | "S02" | "S03" {
  if (action === "back") return page === "S06" ? "S02" : "S06";
  if (action === "recover") return "S07";
  if (action === "support") return "S21";
  if (action === "login") return "S02";
  return "S03";
}

export const googleRecoveryUrl = "https://accounts.google.com/signin/recovery";

export function createRecoveryLauncher(
  open: (url: string) => Promise<unknown>,
) {
  let active = false;
  let lastOpened = -Infinity;
  return async () => {
    if (active || Date.now() - lastOpened < 1000) return "busy";
    active = true;
    try {
      await open(googleRecoveryUrl);
      lastOpened = Date.now();
      return "opened";
    } catch {
      return "unavailable";
    } finally {
      active = false;
    }
  };
}
