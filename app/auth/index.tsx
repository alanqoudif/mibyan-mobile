import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MibyanLogo } from "@/components/mibyan-logo";
import { SFSymbol } from "@/components/sf-symbol";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { supabase } from "@/lib/supabase";
import { fonts, radius } from "@/theme/tokens";

WebBrowser.maybeCompleteAuthSession();

const redirectUri = `${process.env.EXPO_PUBLIC_APP_SCHEME ?? "mibyan"}://auth/callback`;

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<"google" | "signin" | "signup" | "guest" | null>(null);
  const { showToast } = useToast();
  const { enterGuestMode } = useAuth();
  const { t, isRTL } = useLocale();
  const { colors, shadow } = useColors();
  const insets = useSafeAreaInsets();

  async function startGoogle() {
    impact();
    setLoading("google");
    try {
      const url = `https://mibyan.om/~oauth/initiate?provider=google&redirect_uri=${encodeURIComponent(
        redirectUri,
      )}`;
      const result = await WebBrowser.openAuthSessionAsync(url, redirectUri);
      if (result.type === "success") {
        router.replace({ pathname: "/auth/callback", params: { url: result.url } });
      }
    } catch {
      showToast(t("connectionError"));
    } finally {
      setLoading(null);
    }
  }

  async function continueAsGuest() {
    impact();
    setLoading("guest");
    await enterGuestMode();
    setLoading(null);
    router.replace("/chat");
  }

  async function submit(mode: "signin" | "signup") {
    impact();
    if (!email.trim() || password.length < 6) {
      showToast(t("connectionError"));
      return;
    }

    setLoading(mode);
    const authCall =
      mode === "signin"
        ? supabase.auth.signInWithPassword({ email: email.trim(), password })
        : supabase.auth.signUp({ email: email.trim(), password });

    const { error } = await authCall;
    setLoading(null);

    if (error) {
      showToast(error.message || t("connectionError"));
      return;
    }

    router.replace("/chat");
  }

  return (
    <KeyboardAvoidingView
      behavior={process.env.EXPO_OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.bg }}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 22,
          paddingTop: insets.top + 28,
          paddingBottom: insets.bottom + 28,
          gap: 28,
        }}
      >
        <Animated.View entering={FadeIn.duration(300)} style={{ alignItems: "center", gap: 18 }}>
          <View
            style={{
              width: 104,
              height: 104,
              borderRadius: 52,
              backgroundColor: colors.control,
              alignItems: "center",
              justifyContent: "center",
              borderCurve: "continuous",
            }}
          >
            <MibyanLogo size={76} />
          </View>
          <View style={{ alignItems: "center", gap: 8 }}>
            <Text
              selectable
              style={{
                color: colors.foreground,
                fontFamily: fonts.arabicBold,
                fontSize: 34,
                letterSpacing: -0.4,
                textAlign: "center",
              }}
            >
              {t("mibyan")}
            </Text>
            <Text
              selectable
              style={{
                color: colors.muted,
                fontFamily: isRTL ? fonts.arabic : fonts.body,
                fontSize: 16,
                textAlign: "center",
              }}
            >
              {t("tagline")}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(90).duration(260)} style={{ gap: 12 }}>
          <Pressable
            onPress={startGoogle}
            disabled={Boolean(loading)}
            style={{
              minHeight: 54,
              borderRadius: radius.pill,
              backgroundColor: colors.elevated,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: isRTL ? "row-reverse" : "row",
              gap: 10,
              opacity: loading ? 0.72 : 1,
              borderCurve: "continuous",
              boxShadow: shadow.button,
            }}
          >
            <SFSymbol name="globe" size={20} tintColor={colors.foreground} weight="medium" />
            <Text selectable style={{ color: colors.foreground, fontFamily: fonts.arabicBold, fontSize: 16 }}>
              {loading === "google" ? t("loading") : t("googleLogin")}
            </Text>
          </Pressable>

          <Pressable
            onPress={continueAsGuest}
            disabled={Boolean(loading)}
            style={{
              minHeight: 50,
              borderRadius: radius.pill,
              backgroundColor: colors.primarySoft,
              alignItems: "center",
              justifyContent: "center",
              borderCurve: "continuous",
            }}
          >
            <Text selectable style={{ color: colors.primary, fontFamily: fonts.arabicBold, fontSize: 16 }}>
              {loading === "guest" ? t("loading") : t("guestAccess")}
            </Text>
          </Pressable>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder={t("email")}
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            keyboardType="email-address"
            textAlign={isRTL ? "right" : "left"}
            style={{
              minHeight: 52,
              borderRadius: radius.xl,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.input,
              color: colors.foreground,
              fontFamily: isRTL ? fonts.arabic : fonts.body,
              paddingHorizontal: 14,
              borderCurve: "continuous",
            }}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={t("password")}
            placeholderTextColor={colors.muted}
            secureTextEntry
            textAlign={isRTL ? "right" : "left"}
            style={{
              minHeight: 52,
              borderRadius: radius.xl,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.input,
              color: colors.foreground,
              fontFamily: isRTL ? fonts.arabic : fonts.body,
              paddingHorizontal: 14,
              borderCurve: "continuous",
            }}
          />
          <View style={{ flexDirection: isRTL ? "row-reverse" : "row", gap: 10 }}>
            <Pressable
              onPress={() => submit("signin")}
              disabled={Boolean(loading)}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radius.pill,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
                borderCurve: "continuous",
                boxShadow: shadow.button,
              }}
            >
              <Text selectable style={{ color: colors.inverseForeground, fontFamily: fonts.arabicBold }}>
                {t("login")}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => submit("signup")}
              disabled={Boolean(loading)}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radius.pill,
                backgroundColor: "transparent",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: colors.primary,
                borderCurve: "continuous",
              }}
            >
              <Text selectable style={{ color: colors.primary, fontFamily: fonts.arabicBold }}>
                {t("createAccount")}
              </Text>
            </Pressable>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(220).duration(320)}>
          <Text
            selectable
            style={{
              color: colors.muted,
              fontFamily: isRTL ? fonts.arabic : fonts.body,
              fontSize: 12,
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            {t("terms")}
          </Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
