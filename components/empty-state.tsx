import { Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { SFSymbol } from "@/components/sf-symbol";
import { colors, fonts } from "@/theme/tokens";

type EmptyStateProps = {
  icon?: React.ComponentProps<typeof SFSymbol>["name"];
  title: string;
  subtitle?: string;
};

export function EmptyState({ icon = "tray", title, subtitle }: EmptyStateProps) {
  return (
    <Animated.View
      entering={FadeIn.duration(320)}
      style={{ paddingVertical: 56, paddingHorizontal: 24, alignItems: "center", gap: 12 }}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.elevated,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: "center",
          justifyContent: "center",
          borderCurve: "continuous",
        }}
      >
        <SFSymbol name={icon} size={28} tintColor={colors.primary} />
      </View>
      <Text
        selectable
        style={{
          color: colors.foreground,
          fontFamily: fonts.arabicBold,
          fontSize: 18,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          selectable
          style={{
            color: colors.secondaryForeground,
            fontFamily: fonts.arabic,
            fontSize: 15,
            textAlign: "center",
            lineHeight: 22,
          }}
        >
          {subtitle}
        </Text>
      ) : null}
    </Animated.View>
  );
}
