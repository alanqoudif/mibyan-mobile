import { Pressable, Text } from "react-native";

import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";
import type { Conversation } from "@/types/models";

type ChatHistoryItemProps = {
  conversation: Conversation;
  active?: boolean;
  onPress: () => void;
  onDelete?: () => void;
};

export function ChatHistoryItem({ conversation, active, onPress, onDelete }: ChatHistoryItemProps) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();

  return (
    <Pressable
      onPress={() => {
        impact();
        onPress();
      }}
      onLongPress={() => {
        onDelete?.();
      }}
      delayLongPress={400}
      accessibilityRole="button"
      style={{
        paddingHorizontal: 14,
        paddingVertical: 11,
        marginHorizontal: 10,
        marginVertical: 1,
        borderRadius: radius.md,
        backgroundColor: active ? colors.controlPressed : "transparent",
        borderCurve: "continuous",
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          color: colors.foreground,
          fontFamily: fonts.arabic,
          fontSize: 15,
          textAlign: isRTL ? "right" : "left",
        }}
      >
        {conversation.title || t("conversation")}
      </Text>
    </Pressable>
  );
}
