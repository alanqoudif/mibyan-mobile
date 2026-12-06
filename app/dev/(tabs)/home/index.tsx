import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { Link, router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AgentUnification } from "@/components/agent-unification";
import { ChatSuggestions } from "@/components/chat-suggestions";
import { NativeIconButton } from "@/components/native-icon-button";
import { useAuth } from "@/hooks/use-auth";
import { relativeArabicTime } from "@/lib/dates";
import { getLocalConversations } from "@/lib/chat-storage";
import { impact } from "@/lib/haptics";
import { conversationListKey } from "@/lib/query-keys";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { supabase } from "@/lib/supabase";
import { fonts, radius } from "@/theme/tokens";
import type { Conversation } from "@/types/models";

export default function HomeScreen() {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();
  const { isGuest, session } = useAuth();
  const insets = useSafeAreaInsets();

  const recentQuery = useQuery({
    queryKey: [...conversationListKey, "recent", isGuest],
    queryFn: async () => {
      const local = await getLocalConversations();

      if (isGuest || !session) {
        return local.slice(0, 6);
      }

      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(6);

      if (error) return local.slice(0, 6);

      const merged = new Map<string, Conversation>();
      for (const item of [...(data as Conversation[]), ...local]) {
        merged.set(item.id, item);
      }

      return [...merged.values()]
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
        .slice(0, 6);
    },
  });

  const recent = useMemo(() => recentQuery.data ?? [], [recentQuery.data]);

  function startChat(prompt?: string) {
    impact();
    if (prompt) {
      router.push({ pathname: "/chat", params: { prompt } });
      return;
    }
    router.push("/chat");
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 20,
          paddingBottom: 12,
          flexDirection: isRTL ? "row-reverse" : "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: isRTL ? "row-reverse" : "row", alignItems: "center", gap: 10 }}>
          <AgentUnification compact />
          <Text style={{ color: colors.foreground, fontFamily: fonts.arabicBold, fontSize: 22 }}>{t("mibyan")}</Text>
        </View>
        <NativeIconButton
          icon="square.and.pencil"
          onPress={() => startChat()}
          accessibilityLabel={t("newChat")}
          size={40}
          variant="subtle"
        />
      </View>

      <View style={{ flex: 1, justifyContent: "flex-end", gap: 24, paddingBottom: 16 }}>
        <View style={{ paddingHorizontal: 24, gap: 8, alignItems: isRTL ? "flex-end" : "flex-start" }}>
          <Text style={{ color: colors.foreground, fontFamily: fonts.arabicBold, fontSize: 30 }}>{t("howCanIHelp")}</Text>
          <Text
            style={{
              color: colors.secondaryForeground,
              fontFamily: isRTL ? fonts.arabic : fonts.body,
              fontSize: 15,
              lineHeight: 22,
              textAlign: isRTL ? "right" : "left",
            }}
          >
            {t("emptyChatHint")}
          </Text>
        </View>

        <ChatSuggestions onSelect={startChat} />

        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          <View style={{ flexDirection: isRTL ? "row-reverse" : "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: colors.secondaryForeground, fontFamily: fonts.arabicBold, fontSize: 13 }}>{t("recentChats")}</Text>
            <Pressable onPress={() => router.push("/dev/(tabs)/projects")} hitSlop={8}>
              <Text style={{ color: colors.primary, fontFamily: fonts.arabic, fontSize: 14 }}>{t("seeAll")}</Text>
            </Pressable>
          </View>

          {recent.length === 0 ? (
            <View
              style={{
                borderRadius: radius.lg,
                backgroundColor: colors.elevated,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 16,
                borderCurve: "continuous",
              }}
            >
              <Text style={{ color: colors.secondaryForeground, fontFamily: fonts.arabic, textAlign: isRTL ? "right" : "left" }}>
                {t("noChatsYet")}
              </Text>
            </View>
          ) : (
            recent.map((item, index) => (
              <Animated.View key={item.id} entering={FadeInDown.delay(index * 40).duration(260)}>
                <Link href={`/chat/${item.id}` as never} asChild>
                  <Link.Trigger>
                    <Pressable
                      onPress={impact}
                      style={{
                        borderRadius: radius.lg,
                        backgroundColor: colors.elevated,
                        borderWidth: 1,
                        borderColor: colors.border,
                        paddingHorizontal: 14,
                        paddingVertical: 12,
                        flexDirection: isRTL ? "row-reverse" : "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderCurve: "continuous",
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        style={{
                          flex: 1,
                          color: colors.foreground,
                          fontFamily: fonts.arabicBold,
                          fontSize: 16,
                          textAlign: isRTL ? "right" : "left",
                        }}
                      >
                        {item.title || t("conversation")}
                      </Text>
                      <Text style={{ color: colors.secondaryForeground, fontFamily: fonts.arabic, fontSize: 12, marginStart: 8 }}>
                        {relativeArabicTime(item.updated_at)}
                      </Text>
                    </Pressable>
                  </Link.Trigger>
                </Link>
              </Animated.View>
            ))
          )}
        </View>
      </View>
    </View>
  );
}
