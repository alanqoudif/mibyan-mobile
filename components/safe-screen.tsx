import type { PropsWithChildren } from "react";
import { View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/providers/theme-provider";

type SafeScreenProps = PropsWithChildren<{
  edges?: ("top" | "bottom" | "left" | "right")[];
  style?: ViewStyle;
}>;

export function SafeScreen({ children, edges = ["top", "bottom"], style }: SafeScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useColors();

  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: colors.bg,
          paddingTop: edges.includes("top") ? insets.top : 0,
          paddingBottom: edges.includes("bottom") ? insets.bottom : 0,
          paddingLeft: edges.includes("left") ? insets.left : 0,
          paddingRight: edges.includes("right") ? insets.right : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
