declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_SUPABASE_URL: string;
    EXPO_PUBLIC_SUPABASE_ANON_KEY: string;
    EXPO_PUBLIC_API_BASE: string;
    EXPO_PUBLIC_APP_SCHEME: string;
    EXPO_PUBLIC_AI_MODE?: "mock" | "auto";
    EXPO_PUBLIC_DEFAULT_LOCALE?: "ar" | "en";
  }
}
