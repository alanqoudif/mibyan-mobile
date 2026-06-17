import { Pressable, type StyleProp, type ViewStyle } from "react-native";
import type { SymbolViewProps } from "expo-symbols";

import { SFSymbol } from "@/components/sf-symbol";
import { impact } from "@/lib/haptics";
import { useColors } from "@/providers/theme-provider";

type NativeIconButtonProps = {
  icon: SymbolViewProps["name"];
  onPress: () => void;
  size?: number;
  accessibilityLabel: string;
  filled?: boolean;
  variant?: "default" | "filled" | "subtle" | "plain";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function NativeIconButton({
  icon,
  onPress,
  size = 40,
  accessibilityLabel,
  filled = false,
  variant,
  disabled = false,
  style,
}: NativeIconButtonProps) {
  const { colors, shadow } = useColors();
  const resolvedVariant = variant ?? (filled ? "filled" : "default");
  const backgroundColor =
    resolvedVariant === "filled"
      ? colors.primary
      : resolvedVariant === "subtle"
        ? colors.primarySoft
        : resolvedVariant === "plain"
          ? "transparent"
          : colors.control;
  const iconColor =
    resolvedVariant === "filled"
      ? colors.inverseForeground
      : resolvedVariant === "subtle"
        ? colors.primary
        : colors.foreground;

  return (
    <Pressable
      onPress={() => {
        if (disabled) return;
        impact();
        onPress();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.45 : 1,
          boxShadow: resolvedVariant === "default" ? shadow.button : "none",
          borderCurve: "continuous",
        },
        style,
      ]}
    >
      <SFSymbol name={icon} size={size * 0.44} tintColor={iconColor} weight="medium" />
    </Pressable>
  );
}
