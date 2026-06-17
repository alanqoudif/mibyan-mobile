import { Text, View } from "react-native";

import { useColors } from "@/providers/theme-provider";
import { fonts } from "@/theme/tokens";

import { StreamingText } from "./streaming-text";
import { ThinkingIndicator } from "./thinking-indicator";

type AIMessageBlockProps = {
  content: string;
  streaming?: boolean;
  thinking?: boolean;
  thinkingLabel?: string;
  isRTL: boolean;
};

export function AIMessageBlock({
  content,
  streaming,
  thinking,
  thinkingLabel,
  isRTL,
}: AIMessageBlockProps) {
  const { colors } = useColors();

  if (thinking && !content) {
    return (
      <View style={{ paddingVertical: 6 }}>
        <ThinkingIndicator label={thinkingLabel ?? "..."} isRTL={isRTL} inline />
      </View>
    );
  }

  if (streaming || content) {
    return (
      <View style={{ paddingVertical: 6 }}>
        <StreamingText text={content || " "} isRTL={isRTL} />
      </View>
    );
  }

  return (
    <View style={{ paddingVertical: 6 }}>
      <Text
        style={{
          color: colors.secondaryForeground,
          fontFamily: isRTL ? fonts.arabic : fonts.body,
          fontSize: 16,
          lineHeight: 24,
          textAlign: isRTL ? "right" : "left",
        }}
      >
        …
      </Text>
    </View>
  );
}
