import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Conversation, Message } from "@/types/models";

const CONVERSATIONS_KEY = "@mibyan/conversations";
const MESSAGES_PREFIX = "@mibyan/messages/";
const SYNC_QUEUE_KEY = "@mibyan/sync_queue";

export type SyncJob =
  | { type: "conversation"; conversation: Conversation }
  | { type: "message"; message: Message; userId?: string }
  | { type: "touch"; conversationId: string; title?: string };

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getLocalConversations(): Promise<Conversation[]> {
  const items = await readJson<Conversation[]>(CONVERSATIONS_KEY, []);
  return items.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}

export async function saveLocalConversation(conversation: Conversation): Promise<Conversation> {
  const items = await readJson<Conversation[]>(CONVERSATIONS_KEY, []);
  const next = [conversation, ...items.filter((item) => item.id !== conversation.id)];
  await writeJson(CONVERSATIONS_KEY, next);
  return conversation;
}

export async function deleteLocalConversation(conversationId: string) {
  const items = await readJson<Conversation[]>(CONVERSATIONS_KEY, []);
  await writeJson(
    CONVERSATIONS_KEY,
    items.filter((item) => item.id !== conversationId),
  );
  await AsyncStorage.removeItem(`${MESSAGES_PREFIX}${conversationId}`);
}

export async function getLocalMessages(conversationId: string): Promise<Message[]> {
  const items = await readJson<Message[]>(`${MESSAGES_PREFIX}${conversationId}`, []);
  return items.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

export async function saveLocalMessage(message: Message) {
  const key = `${MESSAGES_PREFIX}${message.conversation_id}`;
  const items = await readJson<Message[]>(key, []);
  const next = [...items.filter((item) => item.id !== message.id), message];
  await writeJson(key, next);
}

export async function deleteLocalMessage(messageId: string, conversationId?: string) {
  if (conversationId) {
    const key = `${MESSAGES_PREFIX}${conversationId}`;
    const items = await readJson<Message[]>(key, []);
    await writeJson(
      key,
      items.filter((item) => item.id !== messageId),
    );
    return;
  }

  const conversations = await getLocalConversations();
  await Promise.all(
    conversations.map(async (conversation) => {
      const key = `${MESSAGES_PREFIX}${conversation.id}`;
      const items = await readJson<Message[]>(key, []);
      if (items.some((item) => item.id === messageId)) {
        await writeJson(
          key,
          items.filter((item) => item.id !== messageId),
        );
      }
    }),
  );
}

export async function replaceLocalMessages(conversationId: string, messages: Message[]) {
  await writeJson(`${MESSAGES_PREFIX}${conversationId}`, messages);
}

export async function enqueueSync(job: SyncJob) {
  const queue = await readJson<SyncJob[]>(SYNC_QUEUE_KEY, []);
  queue.push(job);
  await writeJson(SYNC_QUEUE_KEY, queue);
}

export async function drainSyncQueue() {
  const queue = await readJson<SyncJob[]>(SYNC_QUEUE_KEY, []);
  await writeJson(SYNC_QUEUE_KEY, []);
  return queue;
}

export async function peekSyncQueue() {
  return readJson<SyncJob[]>(SYNC_QUEUE_KEY, []);
}

export function createLocalId(prefix: string) {
  return `local-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createConversationId() {
  return globalThis.crypto?.randomUUID?.() ?? createLocalId("conv");
}

export function titleFromInput(input: string) {
  const compact = input.replace(/\s+/g, " ").trim();
  return compact.length > 42 ? `${compact.slice(0, 42)}...` : compact || "New chat";
}
