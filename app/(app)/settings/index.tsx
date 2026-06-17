import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { AnimatedListItem } from "@/components/animated-list-item";
import { NativeToggle } from "@/components/native-toggle";
import { SFSymbol } from "@/components/sf-symbol";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors, useThemePreference } from "@/providers/theme-provider";
import { supabase } from "@/lib/supabase";
import { fonts, radius } from "@/theme/tokens";
import type { Profile } from "@/types/models";

export default function SettingsScreen() {
  const { user, isGuest, exitGuestMode } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { t, isRTL, locale, setLocale } = useLocale();
  const { colors, shadow } = useColors();
  const { preference, setPreference } = useThemePreference();
  const [nameDraft, setNameDraft] = useState("");
  const [notifications, setNotifications] = useState(true);

  const profileQuery = useQuery({
    enabled: Boolean(user?.id) && !isGuest,
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user?.id).single();
      if (error) throw error;
      return data as Profile;
    },
  });

  const usageQuery = useQuery({
    enabled: Boolean(user?.id) && !isGuest,
    queryKey: ["usage", user?.id],
    queryFn: async () => {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const { count, error } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("role", "user")
        .gte("created_at", startOfMonth.toISOString());
      if (error) throw error;
      return count ?? 0;
    },
  });

  const profile = profileQuery.data;
  const displayName =
    profile?.full_name || profile?.name || user?.user_metadata?.full_name || (isGuest ? t("guestAccess") : t("profile"));
  const email = isGuest ? "—" : profile?.email || user?.email || "";

  async function saveName() {
    impact();
    const fullName = nameDraft.trim();
    if (!fullName || !user?.id) return;

    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      showToast(t("connectionError"));
      return;
    }

    setNameDraft("");
    await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
    showToast(t("profileSaved"));
  }

  async function pickAvatar() {
    impact();
    if (!user?.id || isGuest) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.82,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (result.canceled) return;

    try {
      const asset = result.assets[0];
      const response = await fetch(asset.uri);
      const blob = await response.blob();
      const extension = asset.fileName?.split(".").pop() || "jpg";
      const path = `${user.id}/avatar.${extension}`;

      const upload = await supabase.storage.from("avatars").upload(path, blob, {
        contentType: asset.mimeType ?? "image/jpeg",
        upsert: true,
      });

      if (upload.error) throw upload.error;

      const publicUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        avatar_url: publicUrl,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      showToast(t("profileSaved"));
    } catch {
      showToast(t("connectionError"));
    }
  }

  async function signOut() {
    impact();
    if (isGuest) {
      await exitGuestMode();
    } else {
      await supabase.auth.signOut();
    }
    router.replace("/auth");
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 24, gap: 20 }}
    >
      <AnimatedListItem index={0}>
        <View
          style={{
            borderRadius: radius.xl,
            backgroundColor: colors.elevated,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 14,
            gap: 14,
            boxShadow: shadow.soft,
            borderCurve: "continuous",
          }}
        >
          <View style={{ gap: 6 }}>
            <Text selectable style={{ color: colors.secondaryForeground, fontFamily: fonts.arabic, fontSize: 14, textAlign: isRTL ? "right" : "left", lineHeight: 22 }}>
              اضبط حسابك، المظهر، اللغة، وطريقة استخدام التطبيق من مكان واحد.
            </Text>
          </View>

          <Pressable
            onPress={() => {
              impact();
              router.replace("/chat");
            }}
            style={{
              minHeight: 46,
              borderRadius: radius.lg,
              backgroundColor: colors.foreground,
              flexDirection: isRTL ? "row-reverse" : "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              borderCurve: "continuous",
            }}
          >
            <SFSymbol name={isRTL ? "chevron.right" : "chevron.left"} size={16} tintColor={colors.background} />
            <Text selectable style={{ color: colors.background, fontFamily: fonts.arabicBold, fontSize: 15 }}>
              {t("backToChat")}
            </Text>
          </Pressable>
        </View>
      </AnimatedListItem>

      <AnimatedListItem index={1}>
        <SettingsSection title={t("appearance")} colors={colors} isRTL={isRTL} shadow={shadow.soft}>
          <View style={{ gap: 10 }}>
            <Text selectable style={{ color: colors.secondaryForeground, fontFamily: fonts.arabic, fontSize: 14, textAlign: isRTL ? "right" : "left" }}>
              اختر مظهر التطبيق. هذا هو المكان الرئيسي للتحكم بالوضع النهاري والليلي.
            </Text>
            <View
              style={{
                flexDirection: isRTL ? "row-reverse" : "row",
                gap: 8,
                borderRadius: radius.lg,
                backgroundColor: colors.control,
                padding: 4,
                borderCurve: "continuous",
              }}
            >
              {[
                { key: "light", label: t("lightMode") },
                { key: "dark", label: t("darkMode") },
                { key: "system", label: t("autoMode") },
              ].map((item) => {
                const active = preference === item.key;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => void setPreference(item.key as "light" | "dark" | "system")}
                    style={{
                      flex: 1,
                      minHeight: 42,
                      borderRadius: radius.md,
                      backgroundColor: active ? colors.foreground : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                      paddingHorizontal: 8,
                      borderCurve: "continuous",
                    }}
                  >
                    <Text selectable style={{ color: active ? colors.background : colors.foreground, fontFamily: fonts.arabicBold, fontSize: 13, textAlign: "center" }}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </SettingsSection>
      </AnimatedListItem>

      <AnimatedListItem index={2}>
        <SettingsSection title={t("account")} colors={colors} isRTL={isRTL}>
          <View style={{ flexDirection: isRTL ? "row-reverse" : "row", alignItems: "center", gap: 14, paddingVertical: 4 }}>
            <Pressable onPress={pickAvatar} disabled={isGuest}>
              {profile?.avatar_url ? (
                <Image
                  source={{ uri: profile.avatar_url }}
                  style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.elevated }}
                  contentFit="cover"
                />
              ) : (
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: colors.primarySoft,
                    alignItems: "center",
                    justifyContent: "center",
                    borderCurve: "continuous",
                  }}
                >
                  <SFSymbol name="person.fill" size={28} tintColor={colors.primaryGlow} />
                </View>
              )}
            </Pressable>
            <View style={{ flex: 1, alignItems: isRTL ? "flex-end" : "flex-start", gap: 4 }}>
              <Text selectable style={{ color: colors.foreground, fontFamily: fonts.arabicBold, fontSize: 20 }}>
                {displayName}
              </Text>
              <Text selectable style={{ color: colors.secondaryForeground, fontFamily: fonts.body, textAlign: isRTL ? "right" : "left" }}>
                {email}
              </Text>
              <Text selectable style={{ color: colors.primaryGlow, fontFamily: fonts.arabic, fontSize: 13 }}>
                {t("plan")}: {profile?.plan || t("basicPlan")}
              </Text>
            </View>
          </View>

          {!isGuest ? (
            <>
              <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />
              <View style={{ flexDirection: isRTL ? "row-reverse" : "row", gap: 8 }}>
                <TextInput
                  value={nameDraft}
                  onChangeText={setNameDraft}
                  placeholder={t("editName")}
                  placeholderTextColor={colors.mutedForeground}
                  textAlign={isRTL ? "right" : "left"}
                  style={{
                    flex: 1,
                    minHeight: 44,
                    borderRadius: radius.sm,
                    backgroundColor: colors.controlPressed,
                    color: colors.foreground,
                    fontFamily: isRTL ? fonts.arabic : fonts.body,
                    fontSize: 16,
                    paddingHorizontal: 12,
                    borderCurve: "continuous",
                  }}
                />
                <Pressable
                  onPress={saveName}
                  disabled={!nameDraft.trim()}
                  style={{
                    minWidth: 72,
                    minHeight: 44,
                    borderRadius: radius.sm,
                    backgroundColor: colors.primary,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: nameDraft.trim() ? 1 : 0.65,
                    borderCurve: "continuous",
                  }}
                >
                  <Text selectable style={{ color: colors.inverseForeground, fontFamily: fonts.arabicBold }}>
                    {t("save")}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : null}
        </SettingsSection>
      </AnimatedListItem>

      <AnimatedListItem index={3}>
        <SettingsSection title={t("usage")} colors={colors} isRTL={isRTL}>
          <View style={{ minHeight: 44, flexDirection: isRTL ? "row-reverse" : "row", alignItems: "center", gap: 12 }}>
            <SFSymbol name="chart.bar.fill" size={20} tintColor={colors.primary} />
            <Text selectable style={{ flex: 1, color: colors.foreground, fontFamily: fonts.arabicBold, textAlign: isRTL ? "right" : "left" }}>
              {t("messagesThisMonth")}
            </Text>
            <Text selectable style={{ color: colors.secondaryForeground, fontFamily: fonts.body, fontVariant: ["tabular-nums"] }}>
              {isGuest ? "—" : (usageQuery.data ?? "…")}
            </Text>
          </View>
        </SettingsSection>
      </AnimatedListItem>

      <AnimatedListItem index={4}>
        <SettingsSection title={t("preferences")} colors={colors} isRTL={isRTL}>
          <ToggleRow
            title={t("notifications")}
            value={notifications}
            onValueChange={setNotifications}
            colors={colors}
            isRTL={isRTL}
          />
          <RowSeparator colors={colors} />
          <ToggleRow
            title={locale === "ar" ? t("language") : t("languageEn")}
            value={locale === "ar"}
            onValueChange={(value) => void setLocale(value ? "ar" : "en")}
            colors={colors}
            isRTL={isRTL}
          />
        </SettingsSection>
      </AnimatedListItem>

      <Animated.View entering={FadeInDown.delay(180).duration(280)}>
        <Pressable
          onPress={signOut}
          style={{
            minHeight: 50,
            borderRadius: radius.pill,
            backgroundColor: colors.elevated,
            flexDirection: isRTL ? "row-reverse" : "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            borderWidth: 1,
            borderColor: colors.border,
            borderCurve: "continuous",
            boxShadow: shadow.soft,
          }}
        >
          <SFSymbol name="rectangle.portrait.and.arrow.right" size={20} tintColor={colors.destructive} />
          <Text selectable style={{ color: colors.destructive, fontFamily: fonts.arabicBold }}>
            {t("signOut")}
          </Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}

function SettingsSection({
  title,
  children,
  colors,
  isRTL,
  shadow,
}: {
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>["colors"];
  isRTL: boolean;
  shadow?: string;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text
        selectable
        style={{
          color: colors.secondaryForeground,
          fontFamily: fonts.arabicBold,
          fontSize: 13,
          textAlign: isRTL ? "right" : "left",
          paddingHorizontal: 4,
        }}
      >
        {title}
      </Text>
      <View
        style={{
          borderRadius: radius.xl,
          backgroundColor: colors.elevated,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 14,
          paddingVertical: 12,
          boxShadow: shadow,
          borderCurve: "continuous",
        }}
      >
        {children}
      </View>
    </View>
  );
}

function RowSeparator({ colors }: { colors: ReturnType<typeof useColors>["colors"] }) {
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />;
}

function ToggleRow({
  title,
  value,
  onValueChange,
  colors,
  isRTL,
  disabled = false,
}: {
  title: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  colors: ReturnType<typeof useColors>["colors"];
  isRTL: boolean;
  disabled?: boolean;
}) {
  return (
    <View
      style={{
        minHeight: 44,
        flexDirection: isRTL ? "row-reverse" : "row",
        alignItems: "center",
        gap: 12,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <Text
        selectable
        style={{ flex: 1, color: colors.foreground, fontFamily: fonts.arabicBold, textAlign: isRTL ? "right" : "left" }}
      >
        {title}
      </Text>
      <NativeToggle value={value} onValueChange={onValueChange} disabled={disabled} />
    </View>
  );
}
