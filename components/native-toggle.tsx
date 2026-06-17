import { Switch } from "react-native";

import { useColors } from "@/providers/theme-provider";

export function NativeToggle({
  value,
  onValueChange,
  label,
  disabled = false,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  const { colors } = useColors();

  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={{ false: colors.border, true: colors.primary }}
      thumbColor={value ? colors.primaryGlow : colors.muted}
      ios_backgroundColor={colors.border}
    />
  );
}
