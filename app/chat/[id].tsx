import { useLocalSearchParams } from "expo-router";

import { ChatScreen } from "@/components/chat-screen";

export default function ConversationThread() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <ChatScreen conversationId={id} />;
}
