import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from "@react-navigation/native";
import type { Theme } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";

import { getThemePreference, setThemePreference, type ThemePreference } from "@/lib/preferences";
import { darkColors, darkShadows, fonts, lightColors, shadows, type AppColors, type AppShadows } from "@/theme/tokens";

type ThemeContextValue = {
  colors: AppColors;
  shadow: AppShadows;
  isDark: boolean;
  preference: ThemePreference;
  setPreference: (value: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function buildNavigationTheme(colors: AppColors, isDark: boolean): Theme {
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.surface,
      card: colors.elevated,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export function AppThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void getThemePreference().then((value) => {
      setPreferenceState(value);
      setReady(true);
    });
  }, []);

  const isDark = preference === "dark" || (preference === "system" && systemScheme === "dark");
  const colors = isDark ? darkColors : lightColors;
  const shadow = isDark ? darkShadows : shadows;
  const navigationTheme = useMemo(() => buildNavigationTheme(colors, isDark), [colors, isDark]);

  async function setPreference(value: ThemePreference) {
    setPreferenceState(value);
    await setThemePreference(value);
  }

  const value = useMemo(
    () => ({ colors, shadow, isDark, preference, setPreference }),
    [colors, shadow, isDark, preference],
  );

  if (!ready) return null;

  return (
    <ThemeContext.Provider value={value}>
      <NavigationThemeProvider value={navigationTheme}>
        <StatusBar style={isDark ? "light" : "dark"} backgroundColor={colors.bg} />
        {children}
      </NavigationThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useColors() {
  const context = useContext(ThemeContext);
  if (!context) return { colors: lightColors, shadow: shadows, isDark: false };
  return { colors: context.colors, shadow: context.shadow, isDark: context.isDark };
}

export function useThemePreference() {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      preference: "system" as ThemePreference,
      setPreference: async (_: ThemePreference) => {},
      isDark: false,
    };
  }
  return { preference: context.preference, setPreference: context.setPreference, isDark: context.isDark };
}

export function useNavigationThemeOptions() {
  const { colors } = useColors();
  return {
    headerTransparent: true,
    headerShadowVisible: false,
    headerLargeTitleShadowVisible: false,
    headerLargeStyle: { backgroundColor: "transparent" },
    headerTitleStyle: { color: colors.foreground, fontFamily: fonts.arabicBold },
    headerLargeTitleStyle: { color: colors.foreground, fontFamily: fonts.arabicBold },
    headerLargeTitle: true,
    headerBlurEffect: "systemChromeMaterial" as const,
    headerBackButtonDisplayMode: "minimal" as const,
    headerTintColor: colors.primary,
    contentStyle: { backgroundColor: colors.bg },
  };
}
