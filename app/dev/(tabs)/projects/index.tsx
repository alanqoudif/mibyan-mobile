import { useLayoutEffect, useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { Link, router, useNavigation } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { AnimatedListItem } from "@/components/animated-list-item";
import { EmptyState } from "@/components/empty-state";
import { NativeIconButton } from "@/components/native-icon-button";
import { SFSymbol } from "@/components/sf-symbol";
import { Skeleton } from "@/components/skeleton";
import { SwipeRow } from "@/components/swipe-row";
import { useHeaderSearch } from "@/hooks/use-header-search";
import { relativeArabicTime } from "@/lib/dates";
import { impact } from "@/lib/haptics";
import { supabase } from "@/lib/supabase";
import { colors, fonts } from "@/theme/tokens";
import type { Conversation, Project } from "@/types/models";

type TimelineItem =
  | (Conversation & { type: "conversation"; subtitle?: string })
  | (Project & { type: "project"; subtitle?: string });

export default function ProjectsScreen() {
  const search = useHeaderSearch({ placeholder: "بحث" });
  const queryClient = useQueryClient();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <NativeIconButton
          icon="square.and.pencil"
          onPress={() => router.push("/chat")}
          accessibilityLabel="محادثة جديدة"
          size={36}
          style={{ marginEnd: 4 }}
        />
      ),
    });
  }, [navigation]);

  const timelineQuery = useQuery({
    queryKey: ["timeline"],
    queryFn: async () => {
      const [conversations, projects] = await Promise.all([
        supabase
          .from("conversations")
          .select("*, messages(content, created_at)")
          .order("updated_at", { ascending: false })
          .limit(80),
        supabase.from("projects").select("*").order("updated_at", { ascending: false }).limit(80),
      ]);

      if (conversations.error) throw conversations.error;
      if (projects.error) throw projects.error;

      const conversationItems = (conversations.data ?? []).map((item: any) => ({
        ...item,
        type: "conversation" as const,
        subtitle: item.messages?.at?.(-1)?.content ?? "محادثة مع مبيان",
      }));

      const projectItems = (projects.data ?? []).map((item: Project) => ({
        ...item,
        type: "project" as const,
        subtitle: item.description ?? item.status ?? "مشروع",
      }));

      return [...conversationItems, ...projectItems].sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      ) as TimelineItem[];
    },
  });

  const filtered = useMemo(() => {
    const term = search.trim();
    if (!term) return timelineQuery.data ?? [];
    return (timelineQuery.data ?? []).filter((item) =>
      `${item.title ?? ""} ${item.subtitle ?? ""}`.toLowerCase().includes(term.toLowerCase()),
    );
  }, [search, timelineQuery.data]);

  async function deleteItem(item: TimelineItem) {
    if (item.type === "conversation") {
      await supabase.from("messages").delete().eq("conversation_id", item.id);
      await supabase.from("conversations").delete().eq("id", item.id);
    } else {
      await supabase.from("projects").delete().eq("id", item.id);
    }
    await queryClient.invalidateQueries({ queryKey: ["timeline"] });
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      {timelineQuery.isLoading ? (
        <View style={{ padding: 16, gap: 12 }}>
          <Skeleton height={64} />
          <Skeleton height={64} />
          <Skeleton height={64} />
        </View>
      ) : (
        <FlashList
          data={filtered}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
          ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: colors.border, marginStart: 52 }} />}
          ListEmptyComponent={
            <EmptyState
              icon={search.trim() ? "magnifyingglass" : "bubble.left.and.bubble.right"}
              title={search.trim() ? "لا توجد نتائج" : "لا توجد عناصر بعد"}
              subtitle={
                search.trim()
                  ? "جرّب كلمات بحث مختلفة"
                  : "ابدأ محادثة جديدة مع مبيان من زر التحرير أعلى الشاشة"
              }
            />
          }
          renderItem={({ item, index }) => {
            const href = item.type === "conversation" ? `/chat/${item.id}` : `/project/${item.id}`;
            const iconName = item.type === "conversation" ? "bubble.left.fill" : "sparkles";
            const iconColor = item.type === "conversation" ? colors.primaryGlow : colors.muted;
            const title = item.title || (item.type === "conversation" ? "محادثة مع مبيان" : "مشروع");

            return (
              <AnimatedListItem index={index}>
                <SwipeRow onDelete={() => void deleteItem(item)}>
                  <Link href={href as never} asChild>
                    <Link.Trigger>
                      <Pressable
                        onPress={impact}
                        style={{
                          minHeight: 68,
                          flexDirection: "row-reverse",
                          alignItems: "center",
                          gap: 12,
                          paddingVertical: 10,
                        }}
                      >
                        <SFSymbol name={iconName} size={22} tintColor={iconColor} />
                        <View style={{ flex: 1, gap: 4, alignItems: "flex-end" }}>
                          <Text
                            selectable
                            numberOfLines={1}
                            style={{ color: colors.foreground, fontFamily: fonts.arabicBold, fontSize: 17 }}
                          >
                            {title}
                          </Text>
                          <Text
                            selectable
                            numberOfLines={2}
                            style={{
                              color: colors.secondaryForeground,
                              fontFamily: fonts.arabic,
                              lineHeight: 20,
                              textAlign: "right",
                              fontSize: 14,
                            }}
                          >
                            {item.subtitle}
                          </Text>
                        </View>
                        <Text
                          selectable
                          style={{
                            color: colors.secondaryForeground,
                            fontFamily: fonts.arabic,
                            fontSize: 12,
                            fontVariant: ["tabular-nums"],
                          }}
                        >
                          {relativeArabicTime(item.updated_at)}
                        </Text>
                      </Pressable>
                    </Link.Trigger>
                    <Link.Preview />
                    <Link.Menu>
                      <Link.MenuAction
                        title="حذف"
                        icon="trash"
                        destructive
                        onPress={() => void deleteItem(item)}
                      />
                    </Link.Menu>
                  </Link>
                </SwipeRow>
              </AnimatedListItem>
            );
          }}
        />
      )}
    </View>
  );
}
