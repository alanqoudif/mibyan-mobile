import { useLocalSearchParams } from "expo-router";

import { ChatScreen } from "@/components/chat-screen";

export default function ChatHome() {
  const { prompt } = useLocalSearchParams<{ prompt?: string }>();

  return <ChatScreen initialPrompt={typeof prompt === "string" ? prompt : undefined} />;
}
