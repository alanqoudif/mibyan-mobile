import { DefaultTheme, type Theme } from "@react-navigation/native";
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";

import { colors, fonts } from "@/theme/tokens";

export const mibyanTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.surface,
    card: colors.elevated,
    text: colors.foreground,
    border: colors.border,
    notification: colors.destructive,
  },
};

export const nativeStackScreenOptions: NativeStackNavigationOptions = {
  headerTransparent: true,
  headerShadowVisible: false,
  headerLargeTitleShadowVisible: false,
  headerLargeStyle: { backgroundColor: "transparent" },
  headerTitleStyle: {
    color: colors.foreground,
    fontFamily: fonts.arabicBold,
  },
  headerLargeTitleStyle: {
    color: colors.foreground,
    fontFamily: fonts.arabicBold,
  },
  headerLargeTitle: true,
  headerBlurEffect: "systemChromeMaterial",
  headerBackButtonDisplayMode: "minimal",
  headerTintColor: colors.primary,
  contentStyle: { backgroundColor: colors.surface },
};
