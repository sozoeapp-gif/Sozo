type PickerResult =
  { type: "cancelled" } | { type: "success"; data: { idToken: string | null } };

type GooglePicker = {
  hasPreviousSignIn(): boolean;
  signOut(): Promise<unknown>;
  signIn(): Promise<PickerResult>;
};

// Clear only Google's cached choice. Firebase keeps the current session
// until the user selects an account and the credential exchange succeeds.
export async function selectGoogleAccount(
  google: GooglePicker,
  exchange: (idToken: string) => Promise<unknown>,
) {
  if (google.hasPreviousSignIn()) await google.signOut();
  const result = await google.signIn();
  if (result.type === "cancelled") return;
  const token = result.data.idToken;
  if (!token) throw { code: "missing-token" };
  await exchange(token);
}
