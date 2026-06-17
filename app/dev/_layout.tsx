import { Redirect, Stack } from "expo-router";

import { nativeStackScreenOptions } from "@/theme/navigation";

export default function DevLayout() {
  if (!__DEV__) {
    return <Redirect href="/chat" />;
  }

  return (
    <Stack screenOptions={{ ...nativeStackScreenOptions, headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
