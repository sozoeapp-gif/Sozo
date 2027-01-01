import "react-native-url-polyfill/auto";
import "../client";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LaunchSplash } from "../../LaunchSplash";
export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <LaunchSplash>
        <Stack screenOptions={{ headerShown: false }} />
      </LaunchSplash>
    </>
  );
}
