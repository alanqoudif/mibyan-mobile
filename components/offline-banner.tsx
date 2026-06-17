import { Text } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { useNetworkStatus } from "@/hooks/use-network-status";
import { fonts } from "@/theme/tokens";
import { useTheme } from "@/theme/ThemeProvider";

export function OfflineBanner() {
  const isOnline = useNetworkStatus();
  const { theme } = useTheme();

  if (isOnline) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(150)}
      style={{
        backgroundColor: theme.destructiveSoft,
        borderBottomWidth: 1,
        borderColor: theme.destructive,
        paddingVertical: 8,
        paddingHorizontal: 16,
      }}
    >
      <Text
        selectable
        style={{
          color: theme.destructive,
          fontFamily: fonts.arabic,
          textAlign: "center",
        }}
      >
        لا يوجد اتصال
      </Text>
    </Animated.View>
  );
}
