import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors } from "@/theme/tokens";

export function Skeleton({ height, width = "100%" }: { height: number; width?: number | `${number}%` }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1200 }), -1, true);
  }, [progress]);

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.card, colors.controlPressed]),
  }));

  return (
    <View style={{ width }}>
      <Animated.View style={[{ height, borderRadius: 10, borderCurve: "continuous" }, style]} />
    </View>
  );
}
