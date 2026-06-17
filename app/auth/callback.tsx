import { useEffect } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { colors, fonts } from "@/theme/tokens";

function parseTokens(urlOrQuery: string) {
  const normalized = urlOrQuery.includes("://")
    ? urlOrQuery
    : `mibyan://auth/callback?${urlOrQuery}`;
  const parsed = new URL(normalized);
  const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ""));

  return {
    accessToken: parsed.searchParams.get("access_token") ?? hashParams.get("access_token"),
    refreshToken: parsed.searchParams.get("refresh_token") ?? hashParams.get("refresh_token"),
    error: parsed.searchParams.get("error_description") ?? parsed.searchParams.get("error"),
  };
}

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ url?: string; access_token?: string; refresh_token?: string }>();
  const { showToast } = useToast();

  useEffect(() => {
    async function complete() {
      const raw = params.url ?? "";
      const parsed = raw ? parseTokens(raw) : undefined;
      const accessToken = params.access_token ?? parsed?.accessToken;
      const refreshToken = params.refresh_token ?? parsed?.refreshToken;

      if (parsed?.error) {
        showToast(parsed.error);
        router.replace("/auth");
        return;
      }

      if (!accessToken || !refreshToken) {
        showToast("تعذّر إكمال تسجيل الدخول");
        router.replace("/auth");
        return;
      }

      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error) {
        showToast("تعذّر حفظ الجلسة");
        router.replace("/auth");
        return;
      }

      router.replace("/chat");
    }

    void complete();
  }, [params.access_token, params.refresh_token, params.url, showToast]);

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.bg,
      }}
    >
      <Text style={{ color: colors.foreground, fontFamily: fonts.arabicBold }}>
        جارٍ إكمال تسجيل الدخول...
      </Text>
    </View>
  );
}
