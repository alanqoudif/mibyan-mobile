import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from "@react-navigation/native";
import type { Theme } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";

import { getThemePreference, setThemePreference, type ThemePreference } from "@/lib/preferences";
import { fonts, lightTheme, resolveShadows, resolveTheme, type AppShadows, type AppTheme } from "@/theme/tokens";

type ThemeContextValue = {
  theme: AppTheme;
  shadow: AppShadows;
  mode: ThemePreference;
  resolvedMode: "light" | "dark";
  isDark: boolean;
  setMode: (value: ThemePreference) => Promise<void>;
  toggle: () => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function buildNavigationTheme(theme: AppTheme, isDark: boolean): Theme {
  const base = isDark ? DarkTheme : DefaultTheme;

  return {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.primary,
      background: theme.background,
      card: theme.card,
      text: theme.foreground,
      border: theme.border,
      notification: theme.destructive,
    },
  };
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void getThemePreference().then((value) => {
      setModeState(value);
      setReady(true);
    });
  }, []);

  const resolvedMode = mode === "system" ? (systemScheme === "dark" ? "dark" : "light") : mode;
  const isDark = resolvedMode === "dark";
  const theme = useMemo(() => resolveTheme(resolvedMode), [resolvedMode]);
  const shadow = useMemo(() => resolveShadows(resolvedMode), [resolvedMode]);
  const navigationTheme = useMemo(
    () => buildNavigationTheme(theme, isDark),
    [theme, isDark],
  );

  async function setMode(value: ThemePreference) {
    setModeState(value);
    await setThemePreference(value);
  }

  async function toggle() {
    const nextMode = resolvedMode === "dark" ? "light" : "dark";
    await setMode(nextMode);
  }

  const value = useMemo(
    () => ({ theme, shadow, mode, resolvedMode, isDark, setMode, toggle }),
    [theme, shadow, mode, resolvedMode, isDark],
  );

  if (!ready) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>
      <NavigationThemeProvider value={navigationTheme}>
        <StatusBar style={isDark ? "light" : "dark"} backgroundColor={theme.background} />
        {children}
      </NavigationThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    const theme = resolveTheme("light");
    return {
      theme,
      shadow: resolveShadows("light"),
      mode: "system" as ThemePreference,
      resolvedMode: "light" as const,
      isDark: false,
      setMode: async (_value: ThemePreference) => {},
      toggle: async () => {},
    };
  }
  return context;
}

export function useColors() {
  const { theme, shadow, isDark } = useTheme();
  return { colors: theme, shadow, isDark };
}

export function useThemePreference() {
  const { mode, setMode, isDark } = useTheme();
  return {
    preference: mode,
    setPreference: setMode,
    isDark,
  };
}

export function useNavigationThemeOptions() {
  const { theme } = useTheme();

  return {
    headerTransparent: true,
    headerShadowVisible: false,
    headerLargeTitleShadowVisible: false,
    headerLargeStyle: { backgroundColor: "transparent" },
    headerTitleStyle: { color: theme.foreground, fontFamily: fonts.arabicBold },
    headerLargeTitleStyle: { color: theme.foreground, fontFamily: fonts.arabicBold },
    headerLargeTitle: true,
    headerBlurEffect: "systemChromeMaterial" as const,
    headerBackButtonDisplayMode: "minimal" as const,
    headerTintColor: theme.primary,
    contentStyle: { backgroundColor: theme.background },
  };
}

export const fallbackTheme = resolveTheme("light");
export const fallbackBaseTheme = lightTheme;

