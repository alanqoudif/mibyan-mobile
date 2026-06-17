import { Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { useColors } from "@/providers/theme-provider";
import { fonts } from "@/theme/tokens";

type ThinkingIndicatorProps = {
  label: string;
  isRTL?: boolean;
  inline?: boolean;
};

export function ThinkingIndicator({ label, isRTL = true, inline = false }: ThinkingIndicatorProps) {
  const { colors } = useColors();

  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(150)}
      style={{
        paddingHorizontal: inline ? 0 : 20,
        paddingBottom: inline ? 0 : 6,
        alignItems: isRTL ? "flex-end" : "flex-start",
      }}
    >
      <View
        style={{
          flexDirection: isRTL ? "row-reverse" : "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <View style={{ flexDirection: isRTL ? "row-reverse" : "row", gap: 4 }}>
          {[0, 1, 2].map((dot) => (
            <View
              key={dot}
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: colors.mutedForeground,
                opacity: 0.4 + dot * 0.25,
              }}
            />
          ))}
        </View>
        <Text
          selectable
          style={{
            color: colors.secondaryForeground,
            fontFamily: isRTL ? fonts.arabic : fonts.body,
            fontSize: 14,
          }}
        >
          {label}
        </Text>
      </View>
    </Animated.View>
  );
}
