import { Stack } from "expo-router/stack";

import { useLocale } from "@/providers/locale-provider";
import { useNavigationThemeOptions } from "@/providers/theme-provider";

export default function ProjectsTabLayout() {
  const screenOptions = useNavigationThemeOptions();
  const { t } = useLocale();

  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Screen name="index" options={{ title: t("history") }} />
    </Stack>
  );
}
