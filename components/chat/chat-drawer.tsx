import { useEffect, useMemo } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type ListRenderItem,
} from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChatHistoryItem } from "@/components/chat/chat-history-item";
import { SearchChatsInput } from "@/components/chat/search-chats-input";
import { SFSymbol } from "@/components/sf-symbol";
import { useAuth } from "@/hooks/use-auth";
import { filterConversations, groupConversationsByDate } from "@/lib/chat-history";
import { deleteLocalConversation, getLocalConversations } from "@/lib/chat-storage";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { supabase } from "@/lib/supabase";
import { fonts } from "@/theme/tokens";
import type { Conversation } from "@/types/models";

type ChatDrawerProps = {
  open: boolean;
  onClose: () => void;
  activeConversationId?: string;
  search: string;
  onSearchChange: (value: string) => void;
};

export function ChatDrawer({
  open,
  onClose,
  activeConversationId,
  search,
  onSearchChange,
}: ChatDrawerProps) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();
  const { isGuest, session, user } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const queryClient = useQueryClient();
  const drawerWidth = Math.min(width * 0.86, 340);
  const hiddenOffset = isRTL ? drawerWidth : -drawerWidth;
  const translateX = useSharedValue(hiddenOffset);
  const backdropOpacity = useSharedValue(0);

  const conversationsQuery = useQuery({
    queryKey: ["local-conversations", isGuest],
    queryFn: async () => {
      const local = await getLocalConversations();

      if (isGuest || !session) return local;

      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(100);

      if (error) return local;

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
      await queryClient.invalidateQueries({ queryKey: ["local-conversations"] });
      if (activeConversationId === deletedId) {
        onClose();
        router.replace("/chat");
      }
    },
  });

  const sections = useMemo(() => {
    const filtered = filterConversations(conversationsQuery.data ?? [], search);
    return groupConversationsByDate(filtered);
  }, [conversationsQuery.data, search]);

  type HistoryRow =
    | { type: "header"; key: string; titleKey: (typeof sections)[number]["titleKey"] }
    | { type: "conversation"; key: string; conversation: Conversation };

  const historyRows = useMemo<HistoryRow[]>(
    () =>
      sections.flatMap((section) => [
        { type: "header" as const, key: section.key, titleKey: section.titleKey },
        ...section.data.map((conversation) => ({
          type: "conversation" as const,
          key: conversation.id,
          conversation,
        })),
      ]),
    [sections],
  );

  useEffect(() => {
    translateX.value = open
      ? withTiming(0, { duration: 180, easing: Easing.out(Easing.cubic) })
      : withTiming(hiddenOffset, { duration: 150, easing: Easing.in(Easing.cubic) });
    backdropOpacity.value = withTiming(open ? 1 : 0, { duration: open ? 160 : 120 });
  }, [open, hiddenOffset, translateX, backdropOpacity]);

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  function openConversation(id: string) {
    onClose();
    if (activeConversationId === id) return;
    router.push(`/chat/${id}`);
  }

  function openSettings() {
    onClose();
    router.push("/settings");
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

  const displayName =
    user?.user_metadata?.full_name || (isGuest ? t("guestAccess") : t("profile"));

  const renderHistoryRow: ListRenderItem<HistoryRow> = ({ item }) => {
    if (item.type === "header") {
      return (
        <Text
          style={{
            color: colors.muted,
            fontFamily: fonts.arabicBold,
            fontSize: 12,
            paddingHorizontal: 18,
            paddingTop: 16,
            paddingBottom: 6,
            textAlign: isRTL ? "right" : "left",
          }}
        >
          {t(item.titleKey)}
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
  };

  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={onClose}>
      <View style={{ flex: 1, flexDirection: isRTL ? "row-reverse" : "row" }}>
        <Animated.View
          style={[
            {
              width: drawerWidth,
              backgroundColor: colors.elevated,
              borderRightWidth: isRTL ? 0 : 1,
              borderLeftWidth: isRTL ? 1 : 0,
              borderColor: colors.border,
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
            },
            drawerStyle,
          ]}
        >
          <View style={{ paddingHorizontal: 18, paddingTop: 14, paddingBottom: 12 }}>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: fonts.arabicBold,
                fontSize: 21,
                textAlign: isRTL ? "right" : "left",
              }}
            >
              {t("mibyan")}
            </Text>
          </View>

          <SearchChatsInput value={search} onChangeText={onSearchChange} />

          <View style={{ flex: 1 }}>
            <FlatList
              data={historyRows}
              keyExtractor={(item) => item.key}
              renderItem={renderHistoryRow}
              contentInsetAdjustmentBehavior="automatic"
              contentContainerStyle={{ paddingBottom: 16 }}
              ListEmptyComponent={
                <Text
                  style={{
                    color: colors.muted,
                    fontFamily: fonts.arabic,
                    textAlign: "center",
                    paddingVertical: 24,
                    paddingHorizontal: 16,
                  }}
                >
                  {search.trim() ? t("noResults") : t("noChatsYet")}
                </Text>
              }
              keyboardShouldPersistTaps="handled"
            />
          </View>

          <Pressable
            onPress={() => {
              impact();
              openSettings();
            }}
            style={{
              flexDirection: isRTL ? "row-reverse" : "row",
              alignItems: "center",
              gap: 12,
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderTopWidth: 1,
              borderTopColor: colors.border,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: colors.primarySoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <SFSymbol name="person.fill" size={18} tintColor={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={{
                  color: colors.foreground,
                  fontFamily: fonts.arabicBold,
                  fontSize: 15,
                  textAlign: isRTL ? "right" : "left",
                }}
              >
                {displayName}
              </Text>
              <Text
                style={{
                  color: colors.muted,
                  fontFamily: fonts.arabic,
                  fontSize: 13,
                  textAlign: isRTL ? "right" : "left",
                }}
              >
                {t("settings")}
              </Text>
            </View>
            <SFSymbol
              name={isRTL ? "chevron.left" : "chevron.right"}
              size={14}
              tintColor={colors.muted}
            />
          </Pressable>
        </Animated.View>

        <Animated.View style={[{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)" }, backdropStyle]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>
      </View>
    </Modal>
  );
}
