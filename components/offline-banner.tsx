import { Text } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { useNetworkStatus } from "@/hooks/use-network-status";
import { colors, fonts } from "@/theme/tokens";

export function OfflineBanner() {
  const isOnline = useNetworkStatus();

  if (isOnline) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(150)}
      style={{
        backgroundColor: colors.destructiveSoft,
        borderBottomWidth: 1,
        borderColor: "rgba(255,59,48,0.25)",
        paddingVertical: 8,
        paddingHorizontal: 16,
      }}
    >
      <Text
        selectable
        style={{
          color: colors.destructive,
          fontFamily: fonts.arabic,
          textAlign: "center",
        }}
      >
        لا يوجد اتصال
      </Text>
    </Animated.View>
  );
}
