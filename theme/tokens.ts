type ThemeMode = "light" | "dark";

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");
  const value = normalized.length === 3
    ? normalized
        .split("")
        .map((char) => char + char)
        .join("")
    : normalized;

  const int = Number.parseInt(value, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

function withAlpha(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const lightTheme = {
  background: "#FCFCFD",
  foreground: "#1A1A22",
  card: "#FFFFFF",
  cardForeground: "#1A1A22",
  popover: "#FFFFFF",
  popoverForeground: "#1A1A22",
  primary: "#1C1C24",
  primaryForeground: "#FCFCFD",
  secondary: "#F2F2F5",
  secondaryForeground: "#22222B",
  muted: "#F2F2F5",
  mutedForeground: "#71717F",
  accent: "#EDEDF1",
  accentForeground: "#22222B",
  destructive: "#E5484D",
  destructiveForeground: "#FFFFFF",
  border: "#E3E3E8",
  input: "#EAEAEF",
  ring: "#3F3F4A",
  sidebar: "#F7F7F9",
  sidebarForeground: "#2A2A33",
  sidebarBorder: "#E3E3E8",
} as const;

export const darkTheme = {
  background: "#08090C",
  foreground: "#E6E8EE",
  card: "#101218",
  cardForeground: "#E6E8EE",
  popover: "#101218",
  popoverForeground: "#E6E8EE",
  primary: "#E6E8EE",
  primaryForeground: "#08090C",
  secondary: "#1C1F28",
  secondaryForeground: "#E6E8EE",
  muted: "#1C1F28",
  mutedForeground: "#8A8D98",
  accent: "#252936",
  accentForeground: "#E6E8EE",
  destructive: "#FF5C61",
  destructiveForeground: "#FFFFFF",
  border: "#1C1F28",
  input: "#1C1F28",
  ring: "#E6E8EE",
  sidebar: "#0A0B0F",
  sidebarForeground: "#E6E8EE",
  sidebarBorder: "#1C1F28",
} as const;

export const brand = {
  /** Mibyan brand blue (oklch 0.56 0.17 250): live AI, links and focus only. */
  atlasBlue: "#0068BD",
  atlasBlueSoft: "#6CB2F5",
  orbitalGold: "#E0B86B",
  cream: "#F4F1EA",
} as const;

export const gradients = {
  primary: [brand.orbitalGold, brand.atlasBlue],
  aurora: [brand.atlasBlue, brand.atlasBlueSoft, brand.orbitalGold],
} as const;

// Mibyan system: a hairline border separates; shadows only lift a hair (no coloured glows).
const lightShadows = {
  glow: `0 1px 2px ${withAlpha(lightTheme.foreground, 0.05)}`,
  card: `0 1px 2px ${withAlpha(lightTheme.foreground, 0.05)}`,
  soft: `0 1px 2px ${withAlpha(lightTheme.foreground, 0.05)}`,
  input: `0 1px 2px ${withAlpha(lightTheme.foreground, 0.04)}, 0 8px 24px ${withAlpha(lightTheme.foreground, 0.05)}`,
  button: `0 1px 4px ${withAlpha(lightTheme.foreground, 0.08)}`,
  bubble: `0 1px 10px ${withAlpha(lightTheme.foreground, 0.06)}`,
} as const;

const darkShadows = {
  glow: `0 1px 2px ${withAlpha(darkTheme.background, 0.3)}`,
  card: `0 1px 2px ${withAlpha(darkTheme.background, 0.3)}`,
  soft: `0 1px 2px ${withAlpha(darkTheme.background, 0.3)}`,
  input: `0 1px 2px ${withAlpha(darkTheme.background, 0.3)}, 0 8px 24px ${withAlpha(darkTheme.background, 0.45)}`,
  button: `0 1px 4px ${withAlpha(darkTheme.background, 0.3)}`,
  bubble: `0 1px 10px ${withAlpha(darkTheme.background, 0.25)}`,
} as const;

export const shadows = lightShadows;

export const fonts = {
  arabic: "NotoSansArabic_400Regular",
  arabicMedium: "NotoSansArabic_500Medium",
  arabicBold: "NotoSansArabic_700Bold",
  /** Thmanyah: Arabic brand moments only (the new-chat greeting). */
  brand: "Thmanyah-Bold",
  body: "Inter_400Regular",
  bodySemiBold: "Inter_600SemiBold",
} as const;

/** Mibyan mobile radii: controls 12, cards 18, sheets and the composer 26; pills for chips. */
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 18,
  "2xl": 26,
  pill: 999,
} as const;

export const native = {
  background: lightTheme.background,
  secondaryBackground: lightTheme.secondary,
  tertiaryBackground: lightTheme.accent,
  groupedBackground: lightTheme.sidebar,
  label: lightTheme.foreground,
  secondaryLabel: lightTheme.mutedForeground,
  tertiaryLabel: withAlpha(lightTheme.foreground, 0.55),
  separator: lightTheme.border,
  fill: lightTheme.input,
  blue: brand.atlasBlue,
  red: lightTheme.destructive,
} as const;

export type BaseTheme = {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  sidebar: string;
  sidebarForeground: string;
  sidebarBorder: string;
};
export type AppShadows = typeof lightShadows;

export type AppTheme = BaseTheme & {
  bg: string;
  elevated: string;
  foregroundSecondary: string;
  secondaryForegroundSoft: string;
  mutedForegroundSoft: string;
  primarySoft: string;
  primaryGlow: string;
  destructiveSoft: string;
  success: string;
  surface: string;
  userBubble: string;
  assistantBubble: string;
  control: string;
  controlPressed: string;
  inverseForeground: string;
  sidebarMuted: string;
  avatarBackground: string;
  overlay: string;
  borderStrong: string;
  cardShadow: string;
};

function buildTheme(mode: ThemeMode): AppTheme {
  const base = mode === "dark" ? darkTheme : lightTheme;
  const shadowTokens = mode === "dark" ? darkShadows : lightShadows;

  return {
    ...base,
    bg: base.background,
    elevated: base.card,
    foregroundSecondary: base.cardForeground,
    secondaryForegroundSoft: withAlpha(base.secondaryForeground, mode === "dark" ? 0.84 : 0.74),
    mutedForegroundSoft: withAlpha(base.mutedForeground, mode === "dark" ? 0.84 : 0.88),
    primarySoft: withAlpha(mode === "dark" ? brand.atlasBlue : base.primary, mode === "dark" ? 0.2 : 0.08),
    primaryGlow: mode === "dark" ? brand.atlasBlueSoft : brand.orbitalGold,
    destructiveSoft: withAlpha(base.destructive, mode === "dark" ? 0.18 : 0.12),
    success: mode === "dark" ? brand.atlasBlueSoft : brand.atlasBlue,
    surface: base.background,
    userBubble: mode === "dark" ? base.accent : base.secondary,
    assistantBubble: "transparent",
    control: base.secondary,
    controlPressed: base.accent,
    inverseForeground: base.primaryForeground,
    sidebarMuted: withAlpha(base.sidebarForeground, 0.72),
    avatarBackground: base.muted,
    overlay: withAlpha(mode === "dark" ? darkTheme.background : lightTheme.foreground, 0.35),
    borderStrong: withAlpha(base.border, 0.96),
    cardShadow: shadowTokens.card,
  };
}

export function resolveTheme(mode: ThemeMode) {
  return buildTheme(mode);
}

export function resolveShadows(mode: ThemeMode) {
  return mode === "dark" ? darkShadows : lightShadows;
}

export const colors = resolveTheme("light");
