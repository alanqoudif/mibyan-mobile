import { View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";

import { colors, gradients, lightTheme } from "@/theme/tokens";

export function MibyanLogo({ size = 64, style }: { size?: number; style?: ViewStyle }) {
  const innerSize = size - 10;
  const iconSize = innerSize * 0.52;

  return (
    <LinearGradient
      colors={[...gradients.primary]}
      start={{ x: 0.05, y: 0.1 }}
      end={{ x: 0.95, y: 0.9 }}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: colors.borderStrong,
        },
        style,
      ]}
    >
      <View
        style={{
          width: innerSize,
          height: innerSize,
          borderRadius: innerSize / 2,
          backgroundColor: lightTheme.primary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Svg width={iconSize} height={iconSize} viewBox="0 0 64 64" fill="none">
          <Path
            d="M17 39C17 28.5066 25.5066 20 36 20C42.6274 20 48 25.3726 48 32V43"
            stroke={colors.inverseForeground}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M17 44.5C17 39.8056 20.8056 36 25.5 36H31V44.5C31 49.1944 27.1944 53 22.5 53C19.4624 53 17 50.5376 17 47.5V44.5Z"
            stroke={colors.inverseForeground}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M41 14C46.5 15.5 51 20 52.5 25.5"
            stroke={colors.inverseForeground}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.9}
          />
        </Svg>
      </View>
    </LinearGradient>
  );
}
