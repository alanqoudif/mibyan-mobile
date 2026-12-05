import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { SFSymbol } from "@/components/sf-symbol";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

const suggestionKeys = [
  { icon: "photo" as const, titleKey: "suggestImageTitle" as const, bodyKey: "suggestImageBody" as const },
  { icon: "doc.text" as const, titleKey: "suggestWriteTitle" as const, bodyKey: "suggestWriteBody" as const },
  { icon: "lightbulb" as const, titleKey: "suggestExplainTitle" as const, bodyKey: "suggestExplainBody" as const },
  { icon: "map" as const, titleKey: "suggestPlanTitle" as const, bodyKey: "suggestPlanBody" as const },
];

/**
 * Starters above the composer: a plain list of rows aligned to the composer's edges,
 * like the web app's new chat, instead of a ragged cloud of pills.
 */
export function ChatSuggestions({ onSelect }: { onSelect: (text: string) => void }) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();

  return (
    <View style={{ paddingHorizontal: 12 }}>
      {suggestionKeys.map((item, index) => {
        const label = `${t(item.titleKey)} ${t(item.bodyKey)}`;
        return (
          <Animated.View key={item.titleKey} entering={FadeInDown.delay(index * 40).duration(180)}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => {
                impact();
                onSelect(label);
              }}
              style={({ pressed }) => ({
                flexDirection: isRTL ? "row-reverse" : "row",
                alignItems: "center",
                gap: 12,
                minHeight: 48,
                paddingHorizontal: 12,
                borderRadius: radius.md,
                borderCurve: "continuous",
                backgroundColor: pressed ? colors.secondary : "transparent",
              })}
            >
              <SFSymbol name={item.icon} size={18} tintColor={colors.mutedForeground} weight="regular" />
              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  color: colors.mutedForeground,
                  fontFamily: isRTL ? fonts.arabic : fonts.body,
                  fontSize: 15,
                  lineHeight: 24,
                  textAlign: isRTL ? "right" : "left",
                }}
              >
                {label}
              </Text>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}
