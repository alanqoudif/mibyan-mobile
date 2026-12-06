import { useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import { router, usePathname } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChatHistoryItem } from "@/components/chat/chat-history-item";
import { SearchChatsInput } from "@/components/chat/search-chats-input";
import { useAuth } from "@/hooks/use-auth";
import { filterConversations, groupConversationsByDate } from "@/lib/chat-history";
import { deleteLocalConversation, getLocalConversations } from "@/lib/chat-storage";
import { impact } from "@/lib/haptics";
import { conversationListKey } from "@/lib/query-keys";
import { useLocale } from "@/providers/locale-provider";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/theme/ThemeProvider";
import { fonts, radius } from "@/theme/tokens";
import { MibyanLogo } from "@/components/mibyan-logo";
import { SFSymbol } from "@/components/sf-symbol";
import type { Conversation } from "@/types/models";

type DrawerContentProps = {
  navigation: {
    closeDrawer: () => void;
  };
};

type HistoryRow =
  | { type: "header"; key: string; title: string }
  | { type: "conversation"; key: string; conversation: Conversation };

export function AppDrawer(props: DrawerContentProps) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { user, session, isGuest, exitGuestMode } = useAuth();
  const { t, isRTL } = useLocale();
  const { theme } = useTheme();
  const [search, setSearch] = useState("");

  const row = isRTL ? "row-reverse" : "row";
  const textAlign = isRTL ? "right" : "left";
  const displayName = isGuest ? t("guest") : user?.user_metadata?.full_name || user?.email || t("account");
  const email = isGuest ? t("guestSession") : user?.email || "";
  const activeConversationId = pathname.startsWith("/chat/") ? pathname.split("/chat/")[1] : undefined;

  const conversationsQuery = useQuery({
    queryKey: [...conversationListKey, "drawer", isGuest, session?.user?.id],
    queryFn: async () => {
      const local = await getLocalConversations();

      if (isGuest || !session) {
        return local;
      }

      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(100);

      if (error) {
        return local;
      }

      const merged = new Map<string, Conversation>();
      for (const item of [...local, ...(data as Conversation[])]) {
        const existing = merged.get(item.id);
        if (!existing || new Date(item.updated_at) > new Date(existing.updated_at)) {
          merged.set(item.id, item);
        }
      }

      return [...merged.values()].sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      await deleteLocalConversation(conversationId);
      if (!isGuest && session) {
        await supabase.from("conversations").delete().eq("id", conversationId);
      }
    },
    onSuccess: async (_, deletedId) => {
      await queryClient.invalidateQueries({ queryKey: conversationListKey });
      if (activeConversationId === deletedId) {
        props.navigation.closeDrawer();
        router.replace("/chat");
      }
    },
  });

  const allConversations = conversationsQuery.data ?? [];
  const searching = search.trim().length > 0;
  const sections = groupConversationsByDate(filterConversations(allConversations, search));
  const historyRows: HistoryRow[] = sections.flatMap((section) => [
    { type: "header" as const, key: section.key, title: t(section.titleKey) },
    ...section.data.map((conversation) => ({
      type: "conversation" as const,
      key: conversation.id,
      conversation,
    })),
  ]);

  function startNewChat() {
    impact();
    props.navigation.closeDrawer();
    router.replace("/chat");
  }

  function openConversation(id: string) {
    impact();
    props.navigation.closeDrawer();
    if (activeConversationId === id) {
      return;
    }
    router.push(`/chat/${id}`);
  }

  function confirmDelete(conversation: Conversation) {
    impact();
    Alert.alert(conversation.title || t("conversation"), t("deleteChatConfirm"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("deleteChat"),
        style: "destructive",
        onPress: () => deleteMutation.mutate(conversation.id),
      },
    ]);
  }

  function confirmSignOut() {
    impact();
    Alert.alert(t("signOut"), t("signOutConfirm"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("signOut"), style: "destructive", onPress: () => void signOut() },
    ]);
  }

  async function signOut() {
    if (isGuest) {
      await exitGuestMode();
    } else {
      await supabase.auth.signOut();
    }
    props.navigation.closeDrawer();
    router.replace("/auth");
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.sidebar,
        paddingTop: insets.top + 10,
        paddingBottom: Math.max(insets.bottom, 14),
      }}
    >
      <View
        style={{
          paddingHorizontal: 16,
          paddingBottom: 14,
          gap: 14,
          borderBottomWidth: 1,
          borderBottomColor: theme.sidebarBorder,
        }}
      >
        <View
          style={{
            flexDirection: row,
            alignItems: "center",
            gap: 12,
          }}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.card,
              borderWidth: 1,
              borderColor: theme.border,
              borderCurve: "continuous",
            }}
          >
            <MibyanLogo size={30} />
          </View>

          <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
            <Text
              selectable
              numberOfLines={1}
              style={{
                color: theme.foreground,
                fontFamily: fonts.brand,
                fontSize: 24,
                lineHeight: 30,
                textAlign,
              }}
            >
              {t("mibyan")}
            </Text>
            <Text
              selectable
              numberOfLines={1}
              style={{
                color: theme.mutedForeground,
                fontFamily: fonts.arabic,
                fontSize: 13,
                textAlign,
              }}
            >
              {displayName}
              {email ? `  •  ${email}` : ""}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={startNewChat}
          style={({ pressed }) => ({
            minHeight: 50,
            borderRadius: radius.lg,
            backgroundColor: pressed ? theme.secondaryForeground : theme.foreground,
            borderWidth: 1,
            borderColor: pressed ? theme.secondaryForeground : theme.foreground,
            flexDirection: row,
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            borderCurve: "continuous",
          })}
        >
          <Text selectable style={{ color: theme.background, fontFamily: fonts.arabicBold, fontSize: 15 }}>
            {t("startNewChat")}
          </Text>
          <Text selectable style={{ color: theme.background, fontFamily: fonts.bodySemiBold, fontSize: 24, lineHeight: 24 }}>
            +
          </Text>
        </Pressable>
      </View>

      <View style={{ flex: 1, paddingTop: 8 }}>
        {allConversations.length > 0 ? (
          <View style={{ paddingTop: 6 }}>
            <SearchChatsInput value={search} onChangeText={setSearch} />
          </View>
        ) : null}
        <FlatList
          data={historyRows}
          keyExtractor={(item) => item.key}
          contentContainerStyle={{ paddingBottom: 18 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          renderItem={({ item }) => {
            if (item.type === "header") {
              return (
                <Text
                  selectable
                  style={{
                    color: theme.mutedForeground,
                    fontFamily: fonts.arabicBold,
                    fontSize: 12,
                    textAlign,
                    paddingHorizontal: 16,
                    paddingTop: 14,
                    paddingBottom: 6,
                  }}
                >
                  {item.title}
                </Text>
              );
            }

            return (
              <ChatHistoryItem
                conversation={item.conversation}
                active={item.conversation.id === activeConversationId}
                onPress={() => openConversation(item.conversation.id)}
                onDelete={() => confirmDelete(item.conversation)}
              />
            );
          }}
          ListEmptyComponent={
            conversationsQuery.isPending ? null : (
              <View style={{ paddingHorizontal: 18, paddingTop: 20, gap: 8 }}>
                <Text selectable style={{ color: theme.foreground, fontFamily: fonts.arabicBold, fontSize: 15, textAlign }}>
                  {searching ? t("noResults") : t("noChatsYet")}
                </Text>
                <Text selectable style={{ color: theme.mutedForeground, fontFamily: fonts.arabic, fontSize: 14, textAlign, lineHeight: 22 }}>
                  {searching ? t("tryDifferentSearch") : t("drawerEmptyHint")}
                </Text>
              </View>
            )
          }
        />
      </View>

      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: theme.sidebarBorder,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: row, alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Pressable
            onPress={() => {
              impact();
              props.navigation.closeDrawer();
              router.push("/settings");
            }}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: theme.card,
              borderWidth: 1,
              borderColor: theme.border,
              alignItems: "center",
              justifyContent: "center",
              borderCurve: "continuous",
            }}
            accessibilityRole="button"
            accessibilityLabel={t("settings")}
          >
            <SFSymbol name="gearshape.fill" size={18} tintColor={theme.foreground} />
          </Pressable>

          <Pressable onPress={confirmSignOut} accessibilityRole="button" hitSlop={8}>
            <Text selectable style={{ color: theme.destructive, fontFamily: fonts.arabicMedium, fontSize: 15 }}>
              {t("signOut")}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
