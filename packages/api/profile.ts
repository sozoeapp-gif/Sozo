import type { User } from "firebase/auth";

export function accountProfile(
  user: Pick<
    User,
    "displayName" | "email" | "photoURL" | "providerData"
  > | null,
) {
  if (!user) return null;
  const google = user.providerData.find(
    (provider) => provider.providerId === "google.com",
  );
  const email = user.email?.trim() || google?.email?.trim() || "";
  const name = user.displayName?.trim() || google?.displayName?.trim() || "";
  const photo =
    [user.photoURL, google?.photoURL].find((url) =>
      url?.startsWith("https://"),
    ) ?? null;
  const initials =
    (name || email)
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => Array.from(word)[0])
      .join("")
      .toUpperCase() || "?";
  return { email, name, photo, initials };
}

export function profileName(input: string) {
  const name = input.trim().replace(/\s+/gu, " ");
  return name.length <= 60 && /\p{L}/u.test(name) ? name : "";
}

export function confirmationKey(uid: string) {
  return "sozo.profile.v1:" + uid;
}

export function isConfirmed(name: string, saved: string | null) {
  return !!name && name === saved && profileName(name) === name;
}

export async function confirmName(
  input: string,
  current: () => boolean,
  save: (name: string) => Promise<void>,
  remember: (name: string) => Promise<void>,
) {
  const name = profileName(input);
  if (!name || !current()) throw new Error("Invalid profile");
  await save(name);
  if (!current()) throw new Error("Account changed");
  await remember(name);
}
