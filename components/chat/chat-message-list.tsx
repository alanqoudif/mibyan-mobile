import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, View, type ListRenderItem } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { NativeIconButton } from "@/components/native-icon-button";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import type { Message } from "@/types/models";

import { AIMessageBlock } from "./ai-message-block";
import { ChatErrorBlock } from "./chat-error-block";
import { MessageActions } from "./message-actions";
import { UserMessageBubble } from "./user-message-bubble";

type ChatMessageListProps = {
  messages: Message[];
  streamingMessageId?: string | null;
  streamingLabel?: string;
  failedAssistantId?: string | null;
  failedErrorMessage?: string | null;
  onRetry?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  onRegenerate?: (message: Message) => void;
};

const NEAR_BOTTOM_THRESHOLD = 100;
const SCROLL_DOWN_THRESHOLD = 120;

export function ChatMessageList({
  messages,
  streamingMessageId,
  streamingLabel,
  failedAssistantId,
  failedErrorMessage,
  onRetry,
  refreshing,
  onRefresh,
  onRegenerate,
}: ChatMessageListProps) {
  const { colors } = useColors();
  const { isRTL, t } = useLocale();
  const listRef = useRef<FlatList<Message>>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const isNearBottomRef = useRef(true);

  const streamingMessage = messages.find((m) => m.id === streamingMessageId);
  const streamingContent = streamingMessage?.content ?? "";

  const scrollToEnd = useCallback((animated = true) => {
    if (!isNearBottomRef.current) return;
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated }));
  }, []);

  useEffect(() => {
    if (streamingMessageId) {
      scrollToEnd(true);
    }
  }, [streamingMessageId, streamingContent, scrollToEnd]);

  const renderItem: ListRenderItem<Message> = useCallback(
    ({ item }) => {
      const isUser = item.role === "user";
      const isNew = item.id.startsWith("local-");
      const isStreaming = item.id === streamingMessageId;
      const isThinking = isStreaming && !item.content.trim();
      const isFailed = item.id === failedAssistantId;

      return (
        <Animated.View entering={isNew ? FadeInDown.duration(220).springify() : undefined}>
          <View
            style={{
              alignSelf: isUser ? (isRTL ? "flex-start" : "flex-end") : "stretch",
              maxWidth: isUser ? "84%" : "100%",
              marginBottom: isUser ? 8 : 12,
            }}
          >
            {isUser ? (
              <UserMessageBubble content={item.content} isRTL={isRTL} />
            ) : isFailed && onRetry ? (
              <ChatErrorBlock
                message={failedErrorMessage ?? t("genericError")}
                isRTL={isRTL}
                onRetry={onRetry}
              />
            ) : (
              <>
                <AIMessageBlock
                  content={item.content}
                  streaming={isStreaming && !isThinking}
                  thinking={isThinking}
                  thinkingLabel={streamingLabel ?? t("thinking")}
                  isRTL={isRTL}
                />
                {!isStreaming && item.content.trim() ? (
                  <MessageActions
                    content={item.content}
                    isRTL={isRTL}
                    onRegenerate={
                      onRegenerate ? () => onRegenerate(item) : undefined
                    }
                  />
                ) : null}
              </>
            )}
          </View>
        </Animated.View>
      );
    },
    [failedAssistantId, failedErrorMessage, isRTL, onRegenerate, onRetry, streamingLabel, streamingMessageId, t],
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 18 }}
        onContentSizeChange={() => scrollToEnd(true)}
        onLayout={() => scrollToEnd(false)}
        refreshControl={
          onRefresh ? (
            <RefreshControl tintColor={colors.mutedForeground} refreshing={Boolean(refreshing)} onRefresh={onRefresh} />
          ) : undefined
        }
        onScroll={(event) => {
          const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
          const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;
          isNearBottomRef.current = distanceFromBottom < NEAR_BOTTOM_THRESHOLD;
          setShowScrollDown(distanceFromBottom > SCROLL_DOWN_THRESHOLD);
        }}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      />

      {showScrollDown ? (
        <View style={{ position: "absolute", bottom: 12, alignSelf: "center" }}>
          <NativeIconButton
            icon="arrow.down"
            onPress={() => {
              isNearBottomRef.current = true;
              listRef.current?.scrollToEnd({ animated: true });
            }}
            accessibilityLabel={t("scrollDown")}
            size={36}
            variant="subtle"
          />
        </View>
      ) : null}
    </View>
  );
}
