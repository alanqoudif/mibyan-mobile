import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { I18nManager } from "react-native";

import { getLocalePreference, setLocalePreference, type LocalePreference } from "@/lib/preferences";
import { i18n, setI18nLocale, t, type TranslationKey } from "@/lib/i18n";

type LocaleContextValue = {
  locale: LocalePreference;
  isRTL: boolean;
  setLocale: (locale: LocalePreference) => Promise<void>;
  t: (key: TranslationKey, options?: Record<string, string | number>) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

function applyDirection(locale: LocalePreference) {
  const rtl = locale === "ar";
  I18nManager.allowRTL(true);
  if (I18nManager.isRTL !== rtl) {
    I18nManager.forceRTL(rtl);
  }
}

export function LocaleProvider({ children }: PropsWithChildren) {
  const [locale, setLocaleState] = useState<LocalePreference>("ar");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void getLocalePreference().then((value) => {
      setLocaleState(value);
      setI18nLocale(value);
      applyDirection(value);
      setReady(true);
    });
  }, []);

  async function setLocale(next: LocalePreference) {
    setLocaleState(next);
    setI18nLocale(next);
    applyDirection(next);
    await setLocalePreference(next);
  }

  const value = useMemo(
    () => ({
      locale,
      isRTL: locale === "ar",
      setLocale,
      t,
    }),
    [locale],
  );

  if (!ready) return null;

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    return {
      locale: i18n.locale as LocalePreference,
      isRTL: true,
      setLocale: async (_: LocalePreference) => {},
      t,
    };
  }
  return context;
}
