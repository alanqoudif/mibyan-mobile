import { Text, View, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { colors, fonts } from "@/theme/tokens";

export function MibyanLogo({ size = 64, style }: { size?: number; style?: ViewStyle }) {
  return (
    <LinearGradient
      colors={[colors.primaryGlow, colors.primary, colors.primaryGlow]}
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
          borderColor: "rgba(255,255,255,0.18)",
        },
        style,
      ]}
    >
      <View
        style={{
          width: size - 10,
          height: size - 10,
          borderRadius: (size - 10) / 2,
          backgroundColor: "rgba(11,15,26,0.50)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            color: colors.inverseForeground,
            fontFamily: fonts.arabicBold,
            fontSize: size * 0.48,
            lineHeight: size * 0.58,
            includeFontPadding: false,
            textAlign: "center",
          }}
        >
          م
        </Text>
      </View>
    </LinearGradient>
  );
}
