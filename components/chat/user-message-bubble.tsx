import { Text, View } from "react-native";

import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

type UserMessageBubbleProps = {
  content: string;
  isRTL: boolean;
};

export function UserMessageBubble({ content, isRTL }: UserMessageBubbleProps) {
  const { colors } = useColors();

  return (
    <View
      style={{
        borderRadius: radius.xl,
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: colors.userBubble,
        borderCurve: "continuous",
      }}
    >
      <Text
        selectable
        style={{
          color: colors.foreground,
          fontFamily: isRTL ? fonts.arabic : fonts.body,
          fontSize: 16,
          lineHeight: 24,
          textAlign: isRTL ? "right" : "left",
        }}
      >
        {content}
      </Text>
    </View>
  );
}
