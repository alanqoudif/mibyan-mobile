import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { SFSymbol } from "@/components/sf-symbol";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

const suggestionKeys = [
  { icon: "sparkles" as const, titleKey: "suggestImageTitle" as const, bodyKey: "suggestImageBody" as const },
  { icon: "text.badge.plus" as const, titleKey: "suggestWriteTitle" as const, bodyKey: "suggestWriteBody" as const },
  { icon: "lightbulb" as const, titleKey: "suggestExplainTitle" as const, bodyKey: "suggestExplainBody" as const },
  { icon: "map" as const, titleKey: "suggestPlanTitle" as const, bodyKey: "suggestPlanBody" as const },
];

export function ChatSuggestions({ onSelect }: { onSelect: (text: string) => void }) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();

  return (
    <View style={{ paddingHorizontal: 16, gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
        {suggestionKeys.map((item, index) => (
          <Animated.View key={item.titleKey} entering={FadeInDown.delay(index * 50).duration(240)}>
            <Pressable
              onPress={() => {
                impact();
                onSelect(`${t(item.titleKey)} ${t(item.bodyKey)}`);
              }}
              style={{
                flexDirection: isRTL ? "row-reverse" : "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: radius.pill,
                backgroundColor: colors.input,
                borderWidth: 1,
                borderColor: colors.border,
                borderCurve: "continuous",
              }}
            >
              <SFSymbol name={item.icon} size={14} tintColor={colors.primary} weight="medium" />
              <Text
                numberOfLines={1}
                style={{
                  color: colors.foreground,
                  fontFamily: fonts.arabic,
                  fontSize: 14,
                  maxWidth: 140,
                }}
              >
                {t(item.titleKey)}
              </Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}
