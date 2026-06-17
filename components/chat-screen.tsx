import { useState } from "react";
import { KeyboardAvoidingView, Text, View } from "react-native";
import { router } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatDrawer } from "@/components/chat/chat-drawer";
import { ChatMessageList } from "@/components/chat/chat-message-list";
import { ChatTopBar } from "@/components/chat/chat-top-bar";
import { ChatSuggestions } from "@/components/chat-suggestions";
import { Skeleton } from "@/components/skeleton";
import { useChat } from "@/hooks/use-chat";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts } from "@/theme/tokens";
import type { Message } from "@/types/models";

export function ChatScreen({ conversationId, initialPrompt }: { conversationId?: string; initialPrompt?: string }) {
  const { t } = useLocale();
  const { colors } = useColors();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState("");

  const {
    input,
    setInput,
    inputRef,
    messages,
    streaming,
    streamingLabel,
    streamingMessageId,
    failedAssistantId,
    failedErrorMessage,
    loading,
    isEmpty,
    activeConversationId,
    modelName,
    handleSend,
    handleRetry,
    handleRegenerate,
    stopGenerating,
    messagesQuery,
    sendMutation,
    regenerateMutation,
  } = useChat(conversationId, initialPrompt);

  function openAttachments() {
    impact();
    router.push("/chat/attachments");
  }

  function openModelPicker() {
    impact();
    router.push("/chat/model-picker");
  }

  function startNewChat() {
    impact();
    setDrawerOpen(false);
    router.replace("/chat");
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={process.env.EXPO_OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={0}
    >
      <ChatTopBar
        title={modelName}
        onOpenMenu={() => {
          impact();
          setDrawerOpen(true);
        }}
        onNewChat={startNewChat}
        onTitlePress={openModelPicker}
      />

      {loading ? (
        <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16, gap: 14 }}>
          <Skeleton height={62} width="72%" />
          <Skeleton height={86} />
          <Skeleton height={54} width="58%" />
        </View>
      ) : isEmpty ? (
        <View style={{ flex: 1, justifyContent: "center", gap: 24, paddingHorizontal: 16, paddingBottom: 36 }}>
          <Animated.View
            entering={FadeIn.duration(400)}
            style={{ alignItems: "center", paddingHorizontal: 8 }}
          >
            <Text
              selectable
              style={{
                color: colors.foreground,
                fontFamily: fonts.arabicBold,
                fontSize: 30,
                letterSpacing: -0.3,
                textAlign: "center",
              }}
            >
              {t("howCanIHelp")}
            </Text>
          </Animated.View>
          <ChatSuggestions onSelect={handleSend} />
        </View>
      ) : (
        <ChatMessageList
          messages={messages}
          streamingMessageId={streamingMessageId}
          streamingLabel={streamingLabel}
          failedAssistantId={failedAssistantId}
          failedErrorMessage={failedErrorMessage}
          onRetry={handleRetry}
          refreshing={messagesQuery.isRefetching}
          onRefresh={() => void messagesQuery.refetch()}
          onRegenerate={handleRegenerate}
        />
      )}

      <ChatComposer
        value={input}
        onChangeText={setInput}
        onSend={() => handleSend()}
        onStop={stopGenerating}
        onAttach={openAttachments}
        inputRef={inputRef}
        disabled={sendMutation.isPending || regenerateMutation.isPending}
        streaming={streaming}
      />

      <ChatDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeConversationId={activeConversationId}
        search={drawerSearch}
        onSearchChange={setDrawerSearch}
      />
    </KeyboardAvoidingView>
  );
}

export type { Message };
