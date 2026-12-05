import "@/global.css";
import "react-native-gesture-handler";

import { I18nManager, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Stack } from "expo-router/stack";
import {
  Inter_400Regular,
  Inter_600SemiBold,
  useFonts as useInterFonts,
} from "@expo-google-fonts/inter";
import {
  NotoSansArabic_400Regular,
  NotoSansArabic_500Medium,
  NotoSansArabic_700Bold,
  useFonts as useNotoArabicFonts,
} from "@expo-google-fonts/noto-sans-arabic";
import { useFonts as useBrandFonts } from "expo-font";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { OfflineBanner } from "@/components/offline-banner";
import { AgentUnification } from "@/components/agent-unification";
import { AuthProvider } from "@/providers/auth-provider";
import { LocaleProvider } from "@/providers/locale-provider";
import { AppQueryProvider } from "@/providers/query-provider";
import { AppThemeProvider, useColors, useNavigationThemeOptions } from "@/providers/theme-provider";
import { ToastProvider } from "@/providers/toast-provider";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

function RootNavigator() {
  const screenOptions = useNavigationThemeOptions();

  return (
    <>
      <OfflineBanner />
      <Stack screenOptions={screenOptions}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
        <Stack.Screen name="dev" options={{ headerShown: false }} />
        <Stack.Screen name="project/[id]" options={{ headerLargeTitle: false, title: "مشروع" }} />
        <Stack.Screen
          name="web/[url]"
          options={{
            presentation: "modal",
            headerLargeTitle: false,
            title: "مبيان",
          }}
        />
      </Stack>
    </>
  );
}

function SplashWhileLoadingFonts() {
  const { colors } = useColors();

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
      <Animated.View entering={FadeIn.duration(400)}>
        <AgentUnification compact />
      </Animated.View>
    </View>
  );
}

export default function RootLayout() {
  const [interLoaded] = useInterFonts({ Inter_400Regular, Inter_600SemiBold });
  // Mibyan system fonts: Inter + Noto Sans Arabic for the UI, Thmanyah for the Arabic greeting only.
  const [arabicLoaded] = useNotoArabicFonts({
    NotoSansArabic_400Regular,
    NotoSansArabic_500Medium,
    NotoSansArabic_700Bold,
  });
  const [brandLoaded] = useBrandFonts({ "Thmanyah-Bold": require("../assets/fonts/Thmanyah-Bold.otf") });

  if (!interLoaded || !arabicLoaded || !brandLoaded) {
    return (
      <SafeAreaProvider>
        <AppThemeProvider>
          <SplashWhileLoadingFonts />
        </AppThemeProvider>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <LocaleProvider>
          <AppQueryProvider>
            <AuthProvider>
              <ToastProvider>
                <RootNavigator />
              </ToastProvider>
            </AuthProvider>
          </AppQueryProvider>
        </LocaleProvider>
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}
