import { drainSyncQueue, type SyncJob } from "@/lib/chat-storage";
import { supabase } from "@/lib/supabase";
import type { Conversation } from "@/types/models";

export async function syncConversation(conversation: Conversation, userId?: string) {
  const row = {
    id: conversation.id,
    title: conversation.title,
    user_id: userId,
    updated_at: conversation.updated_at,
    created_at: conversation.created_at,
  };

  const { error } = await supabase.from("conversations").upsert(row);
  if (error) {
    const fallback = await supabase.from("conversations").upsert({
      id: conversation.id,
      title: conversation.title,
      updated_at: conversation.updated_at,
      created_at: conversation.created_at,
    });
    if (fallback.error) throw fallback.error;
  }
}

async function syncMessage(job: Extract<SyncJob, { type: "message" }>) {
  const row = {
    id: job.message.id.startsWith("local-") ? undefined : job.message.id,
    conversation_id: job.message.conversation_id,
    role: job.message.role,
    content: job.message.content,
    user_id: job.userId,
    created_at: job.message.created_at,
  };

  const { error } = await supabase.from("messages").insert(row);
  if (error) {
    const fallback = await supabase.from("messages").insert({
      conversation_id: job.message.conversation_id,
      role: job.message.role,
      content: job.message.content,
      created_at: job.message.created_at,
    });
    if (fallback.error) throw fallback.error;
  }
}

async function touchConversation(conversationId: string, title?: string) {
  await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString(), ...(title ? { title } : {}) })
    .eq("id", conversationId);
}

export async function processSyncQueue(userId?: string) {
  const jobs = await drainSyncQueue();
  const failed: SyncJob[] = [];

  for (const job of jobs) {
    try {
      if (job.type === "conversation") {
        await syncConversation(job.conversation, userId);
      } else if (job.type === "message") {
        await syncMessage({ ...job, userId: job.userId ?? userId });
      } else if (job.type === "touch") {
        await touchConversation(job.conversationId, job.title);
      }
    } catch {
      failed.push(job);
    }
  }

  if (failed.length > 0) {
    const { enqueueSync } = await import("@/lib/chat-storage");
    for (const job of failed) {
      await enqueueSync(job);
    }
  }
}
