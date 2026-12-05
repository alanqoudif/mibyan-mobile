import { KeyboardAvoidingView, Text, View } from "react-native";
import { router, useNavigation } from "expo-router";
import { DrawerActions } from "@react-navigation/native";
import Animated, { FadeIn } from "react-native-reanimated";

import { ChatComposer } from "@/components/chat/chat-composer";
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
  const { t, isRTL } = useLocale();
  const { colors } = useColors();
  const navigation = useNavigation();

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
          navigation.getParent()?.dispatch(DrawerActions.openDrawer());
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
        <View style={{ flex: 1, justifyContent: "flex-end", gap: 20, paddingBottom: 8 }}>
          <Animated.View
            entering={FadeIn.duration(400)}
            style={{ alignItems: "center", paddingHorizontal: 8 }}
          >
            <Text
              selectable
              style={{
                color: colors.foreground,
                // Arabic greets in Thmanyah (the brand voice); English in the UI face, like the web app.
                fontFamily: isRTL ? fonts.brand : fonts.body,
                fontSize: isRTL ? 28 : 26,
                lineHeight: isRTL ? 42 : 32,
                letterSpacing: isRTL ? 0 : -0.3,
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
    </KeyboardAvoidingView>
  );
}

export type { Message };
