import type { TranslationKey } from "@/lib/i18n";
import type { Conversation } from "@/types/models";

export type ChatHistorySection = {
  key: string;
  titleKey: TranslationKey;
  data: Conversation[];
};

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy.getTime();
}

export function groupConversationsByDate(conversations: Conversation[]): ChatHistorySection[] {
  const now = new Date();
  const todayStart = startOfDay(now);
  const yesterdayStart = todayStart - 86_400_000;

  const today: Conversation[] = [];
  const yesterday: Conversation[] = [];
  const previous: Conversation[] = [];

  for (const conversation of conversations) {
    const updated = new Date(conversation.updated_at).getTime();
    if (updated >= todayStart) {
      today.push(conversation);
    } else if (updated >= yesterdayStart) {
      yesterday.push(conversation);
    } else {
      previous.push(conversation);
    }
  }

  const sections: ChatHistorySection[] = [];
  if (today.length > 0) sections.push({ key: "today", titleKey: "today", data: today });
  if (yesterday.length > 0) sections.push({ key: "yesterday", titleKey: "yesterday", data: yesterday });
  if (previous.length > 0) sections.push({ key: "previous", titleKey: "previous", data: previous });
  return sections;
}

export function filterConversations(conversations: Conversation[], query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return conversations;
  return conversations.filter((item) => (item.title ?? "").toLowerCase().includes(term));
}
