import { Text } from "react-native";

import { useColors } from "@/providers/theme-provider";
import { fonts } from "@/theme/tokens";

type StreamingTextProps = {
  text: string;
  isRTL: boolean;
};

export function StreamingText({ text, isRTL }: StreamingTextProps) {
  const { colors } = useColors();

  return (
    <Text
      selectable
      style={{
        color: colors.foreground,
        fontFamily: isRTL ? fonts.arabic : fonts.body,
        fontSize: 16,
        lineHeight: 25,
        textAlign: isRTL ? "right" : "left",
      }}
    >
      {text}
    </Text>
  );
}
