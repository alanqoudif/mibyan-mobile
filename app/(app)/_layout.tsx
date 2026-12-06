import type { ComponentProps } from "react";
import { Drawer } from "expo-router/drawer";

import { AppDrawer } from "@/components/AppDrawer";
import { useLocale } from "@/providers/locale-provider";
import { useTheme } from "@/theme/ThemeProvider";

export default function AppLayout() {
  const { theme } = useTheme();
  const { isRTL } = useLocale();

  return (
    <Drawer
      drawerContent={(props: ComponentProps<typeof AppDrawer>) => <AppDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "front",
        drawerPosition: isRTL ? "right" : "left",
        drawerStyle: { width: 312, backgroundColor: theme.sidebar },
        overlayColor: theme.overlay,
        swipeEdgeWidth: 24,
        sceneStyle: { backgroundColor: theme.background },
      }}
    >
      <Drawer.Screen name="chat" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen name="settings" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen name="projects" options={{ drawerItemStyle: { display: "none" } }} />
      <Drawer.Screen name="notifications" options={{ drawerItemStyle: { display: "none" } }} />
    </Drawer>
  );
}
