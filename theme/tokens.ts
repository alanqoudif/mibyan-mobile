import { PlatformColor } from "react-native";

export const native = {
  background: PlatformColor("systemBackground"),
  secondaryBackground: PlatformColor("secondarySystemBackground"),
  tertiaryBackground: PlatformColor("tertiarySystemBackground"),
  groupedBackground: PlatformColor("systemGroupedBackground"),
  label: PlatformColor("label"),
  secondaryLabel: PlatformColor("secondaryLabel"),
  tertiaryLabel: PlatformColor("tertiaryLabel"),
  separator: PlatformColor("separator"),
  fill: PlatformColor("systemFill"),
  blue: PlatformColor("systemBlue"),
  red: PlatformColor("systemRed"),
} as const;

export type AppShadows = {
  soft: string;
  input: string;
  button: string;
  bubble: string;
};

export type AppColors = {
  bg: string;
  card: string;
  elevated: string;
  border: string;
  foreground: string;
  secondaryForeground: string;
  muted: string;
  tertiary: string;
  primary: string;
  primaryGlow: string;
  primarySoft: string;
  destructive: string;
  destructiveSoft: string;
  success: string;
  surface: string;
  input: string;
  userBubble: string;
  assistantBubble: string;
  control: string;
  controlPressed: string;
  inverseForeground: string;
};

export const lightColors: AppColors = {
  bg: "#FFFFFF",
  card: "#F2F2F7",
  elevated: "#FFFFFF",
  border: "rgba(60,60,67,0.12)",
  foreground: "#1C1C1E",
  secondaryForeground: "rgba(28,28,30,0.72)",
  muted: "rgba(60,60,67,0.58)",
  tertiary: "rgba(60,60,67,0.34)",
  primary: "#A37F3D",
  primaryGlow: "#D4AF6F",
  primarySoft: "rgba(163,127,61,0.14)",
  destructive: "#FF3B30",
  destructiveSoft: "rgba(255,59,48,0.12)",
  success: "#34C759",
  surface: "#FFFFFF",
  input: "#F4F4F5",
  userBubble: "#F0F0F0",
  assistantBubble: "transparent",
  control: "#F4F4F5",
  controlPressed: "#E8E8EA",
  inverseForeground: "#FFFFFF",
};

export const darkColors: AppColors = {
  bg: "#0D0D0D",
  card: "#1A1A1A",
  elevated: "#1A1A1A",
  border: "rgba(255,255,255,0.08)",
  foreground: "#F5F5F5",
  secondaryForeground: "rgba(245,245,245,0.72)",
  muted: "rgba(245,245,245,0.48)",
  tertiary: "rgba(245,245,245,0.28)",
  primary: "#C9A227",
  primaryGlow: "#E0BC5A",
  primarySoft: "rgba(201,162,39,0.16)",
  destructive: "#FF453A",
  destructiveSoft: "rgba(255,69,58,0.14)",
  success: "#30D158",
  surface: "#0D0D0D",
  input: "#1A1A1A",
  userBubble: "#2A2A2A",
  assistantBubble: "transparent",
  control: "#1A1A1A",
  controlPressed: "#252525",
  inverseForeground: "#0D0D0D",
};

/** @deprecated Use useColors() from theme provider */
export const colors = lightColors;

export const fonts = {
  arabic: "Tajawal_500Medium",
  arabicBold: "Tajawal_700Bold",
  body: "Inter_400Regular",
  bodySemiBold: "Inter_600SemiBold",
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const shadows = {
  soft: "0 2px 12px rgba(15,23,42,0.07)",
  input: "0 8px 24px rgba(15,23,42,0.10)",
  button: "0 1px 4px rgba(15,23,42,0.08)",
  bubble: "0 1px 10px rgba(15,23,42,0.06)",
} as const;

export const darkShadows = {
  soft: "0 2px 12px rgba(0,0,0,0.35)",
  input: "0 8px 24px rgba(0,0,0,0.45)",
  button: "0 1px 4px rgba(0,0,0,0.3)",
  bubble: "0 1px 10px rgba(0,0,0,0.25)",
} as const;
