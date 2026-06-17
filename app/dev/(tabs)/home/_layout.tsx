import { Stack } from "expo-router/stack";

import { useNavigationThemeOptions } from "@/providers/theme-provider";

export default function HomeLayout() {
  const screenOptions = useNavigationThemeOptions();

  return (
    <Stack screenOptions={{ ...screenOptions, headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
