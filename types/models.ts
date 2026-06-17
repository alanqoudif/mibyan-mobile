export type ChatRole = "user" | "assistant" | "system";

export type Conversation = {
  id: string;
  user_id?: string;
  title: string | null;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown> | null;
};

export type Message = {
  id: string;
  conversation_id: string;
  role: ChatRole;
  content: string;
  created_at: string;
  metadata?: Record<string, unknown> | null;
};

export type Project = {
  id: string;
  user_id?: string;
  title: string | null;
  description?: string | null;
  status?: string | null;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown> | null;
};

export type Profile = {
  id: string;
  full_name?: string | null;
  name?: string | null;
  avatar_url?: string | null;
  email?: string | null;
  plan?: string | null;
  updated_at?: string | null;
};

export type PublicChatMessage = {
  role: ChatRole;
  content: string;
};
