import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  onboarding: "@mibyan/onboarding_complete",
  theme: "@mibyan/theme",
  locale: "@mibyan/locale",
  guest: "@mibyan/guest_mode",
  model: "@mibyan/model",
} as const;

export type ThemePreference = "light" | "dark" | "system";
export type LocalePreference = "ar" | "en";
export type ModelPreference = "default" | "fast" | "deep";

export async function getOnboardingComplete() {
  return (await AsyncStorage.getItem(KEYS.onboarding)) === "1";
}

export async function setOnboardingComplete() {
  await AsyncStorage.setItem(KEYS.onboarding, "1");
}

export async function getThemePreference(): Promise<ThemePreference> {
  const value = await AsyncStorage.getItem(KEYS.theme);
  if (value === "dark" || value === "light" || value === "system") return value;
  return "system";
}

export async function setThemePreference(theme: ThemePreference) {
  await AsyncStorage.setItem(KEYS.theme, theme);
}

export async function getLocalePreference(): Promise<LocalePreference> {
  const value = await AsyncStorage.getItem(KEYS.locale);
  return value === "en" ? "en" : "ar";
}

export async function setLocalePreference(locale: LocalePreference) {
  await AsyncStorage.setItem(KEYS.locale, locale);
}

export async function getGuestMode() {
  return (await AsyncStorage.getItem(KEYS.guest)) === "1";
}

export async function setGuestMode(enabled: boolean) {
  if (enabled) {
    await AsyncStorage.setItem(KEYS.guest, "1");
  } else {
    await AsyncStorage.removeItem(KEYS.guest);
  }
}

export async function getModelPreference(): Promise<ModelPreference> {
  const value = await AsyncStorage.getItem(KEYS.model);
  if (value === "fast" || value === "deep" || value === "default") return value;
  return "default";
}

export async function setModelPreference(model: ModelPreference) {
  await AsyncStorage.setItem(KEYS.model, model);
}
