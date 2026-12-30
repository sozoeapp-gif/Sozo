import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AccountHelp } from "@sozo/ui/AccountHelp";
import { leaveAccountHelp } from "@sozo/api/signIn";
export default function Help() {
  const router = useRouter();
  return (
    <>
      <StatusBar style="dark" />
      <AccountHelp
        leave={(retry) => {
          router.replace("/sign-in");
          leaveAccountHelp(retry);
        }}
      />
    </>
  );
}
