import { Pressable, Text, View } from "react-native";

import { SFSymbol } from "@/components/sf-symbol";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

type ChatErrorBlockProps = {
  message: string;
  isRTL: boolean;
  onRetry: () => void;
};

export function ChatErrorBlock({ message, isRTL, onRetry }: ChatErrorBlockProps) {
  const { colors } = useColors();
  const { t } = useLocale();

  return (
    <View
      style={{
        paddingVertical: 8,
        alignItems: isRTL ? "flex-end" : "flex-start",
      }}
    >
      <Text
        style={{
          color: colors.secondaryForeground,
          fontFamily: isRTL ? fonts.arabic : fonts.body,
          fontSize: 15,
          lineHeight: 22,
          textAlign: isRTL ? "right" : "left",
          marginBottom: 8,
        }}
      >
        {message}
      </Text>
      <Pressable
        onPress={() => {
          impact();
          onRetry();
        }}
        style={{
          flexDirection: isRTL ? "row-reverse" : "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: radius.pill,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          borderCurve: "continuous",
        }}
      >
        <SFSymbol name="arrow.clockwise" size={14} tintColor={colors.foreground} />
        <Text
          style={{
            color: colors.foreground,
            fontFamily: isRTL ? fonts.arabicBold : fonts.body,
            fontSize: 14,
          }}
        >
          {t("retry")}
        </Text>
      </Pressable>
    </View>
  );
}
