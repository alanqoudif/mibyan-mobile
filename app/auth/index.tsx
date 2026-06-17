import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInLeft,
  FadeInRight,
  FadeOutLeft,
  FadeOutRight,
  LinearTransition,
} from "react-native-reanimated";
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
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<"google" | "signin" | "signup" | "guest" | null>(null);
  const { showToast } = useToast();
  const { enterGuestMode } = useAuth();
  const { t, isRTL } = useLocale();
  const { colors, shadow } = useColors();
  const insets = useSafeAreaInsets();
  const isSignup = authMode === "signup";
  const modeIndicatorSide = isRTL ? (isSignup ? 4 : "50%") : isSignup ? "50%" : 4;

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
    if (!email.trim() || password.length < 6 || (mode === "signup" && !fullName.trim())) {
      showToast(t("connectionError"));
      return;
    }

    setLoading(mode);
    const authCall =
      mode === "signin"
        ? supabase.auth.signInWithPassword({ email: email.trim(), password })
        : supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                full_name: fullName.trim(),
                name: fullName.trim(),
                username: fullName.trim(),
              },
            },
          });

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
          <MibyanLogo size={92} />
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
                color: colors.secondaryForeground,
                fontFamily: isRTL ? fonts.arabic : fonts.body,
                fontSize: 16,
                textAlign: "center",
              }}
            >
              {authMode === "signup" ? t("authCreateHint") : t("authLoginHint")}
            </Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(90).duration(260)} style={{ gap: 12 }}>
          <View
            style={{
              flexDirection: isRTL ? "row-reverse" : "row",
              backgroundColor: colors.card,
              borderRadius: radius.pill,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 4,
              gap: 6,
              borderCurve: "continuous",
              position: "relative",
            }}
          >
            <Animated.View
              layout={LinearTransition.duration(220)}
              style={{
                position: "absolute",
                top: 4,
                bottom: 4,
                width: "48.5%",
                borderRadius: radius.pill,
                backgroundColor: colors.foreground,
                left: modeIndicatorSide as never,
              }}
            />
            <Pressable
              onPress={() => setAuthMode("signin")}
              style={{
                flex: 1,
                minHeight: 42,
                borderRadius: radius.pill,
                alignItems: "center",
                justifyContent: "center",
                borderCurve: "continuous",
                zIndex: 1,
              }}
            >
              <Text selectable style={{ color: authMode === "signin" ? colors.background : colors.foreground, fontFamily: fonts.arabicBold, fontSize: 15 }}>
                {t("login")}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setAuthMode("signup")}
              style={{
                flex: 1,
                minHeight: 42,
                borderRadius: radius.pill,
                alignItems: "center",
                justifyContent: "center",
                borderCurve: "continuous",
                zIndex: 1,
              }}
            >
              <Text selectable style={{ color: authMode === "signup" ? colors.background : colors.foreground, fontFamily: fonts.arabicBold, fontSize: 15 }}>
                {t("createAccount")}
              </Text>
            </Pressable>
          </View>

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

          <Animated.View
            key={authMode}
            entering={isSignup ? FadeInLeft.duration(220) : FadeInRight.duration(220)}
            exiting={isSignup ? FadeOutLeft.duration(180) : FadeOutRight.duration(180)}
            layout={LinearTransition.duration(220)}
            style={{ gap: 12 }}
          >
            {isSignup ? (
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder={t("fullName")}
                placeholderTextColor={colors.mutedForeground}
                textAlign={isRTL ? "right" : "left"}
                style={{
                  minHeight: 52,
                  borderRadius: radius.xl,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.input,
                  color: colors.foreground,
                  fontFamily: isRTL ? fonts.arabic : fonts.body,
                  fontSize: 16,
                  paddingHorizontal: 14,
                  borderCurve: "continuous",
                }}
              />
            ) : null}

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={t("email")}
              placeholderTextColor={colors.mutedForeground}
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
                fontSize: 16,
                paddingHorizontal: 14,
                borderCurve: "continuous",
              }}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={t("password")}
              placeholderTextColor={colors.mutedForeground}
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
                fontSize: 16,
                paddingHorizontal: 14,
                borderCurve: "continuous",
              }}
            />
          </Animated.View>
          <Pressable
            onPress={() => submit(authMode)}
            disabled={Boolean(loading)}
            style={{
              minHeight: 50,
              borderRadius: radius.pill,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
              borderCurve: "continuous",
              boxShadow: shadow.button,
            }}
          >
            <Text selectable style={{ color: colors.inverseForeground, fontFamily: fonts.arabicBold, fontSize: 16 }}>
              {loading === authMode ? t("loading") : authMode === "signup" ? t("createAccount") : t("login")}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setAuthMode((current) => (current === "signin" ? "signup" : "signin"))}
            style={{ alignItems: "center", justifyContent: "center", paddingVertical: 4 }}
          >
            <Text selectable style={{ color: colors.secondaryForeground, fontFamily: fonts.arabic, fontSize: 14 }}>
              {authMode === "signin" ? t("needAccount") : t("haveAccount")}
            </Text>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(220).duration(320)}>
          <Text
            selectable
            style={{
              color: colors.secondaryForeground,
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
