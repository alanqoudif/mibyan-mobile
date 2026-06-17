import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { type ColorValue } from "react-native";

import { colors } from "@/theme/tokens";

type SFSymbolProps = {
  name: SymbolViewProps["name"];
  size?: number;
  tintColor?: ColorValue;
  weight?: SymbolViewProps["weight"];
};

export function SFSymbol({
  name,
  size = 20,
  tintColor = colors.foreground,
  weight = "regular",
}: SFSymbolProps) {
  return (
    <SymbolView
      name={name}
      tintColor={tintColor ?? colors.foreground}
      weight={weight}
      resizeMode="scaleAspectFit"
      style={{ width: size, height: size }}
    />
  );
}
