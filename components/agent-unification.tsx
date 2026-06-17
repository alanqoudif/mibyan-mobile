import { useEffect, useState } from "react";
import { AccessibilityInfo, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { MibyanLogo } from "@/components/mibyan-logo";
import { brand, colors } from "@/theme/tokens";

const orbitColors = [
  colors.primary,
  colors.primaryGlow,
  colors.primarySoft,
  brand.orbitalGold,
  brand.atlasBlue,
  colors.primary,
  brand.atlasBlueSoft,
  brand.cream,
];

function OrbitDot({ index, reducedMotion }: { index: number; reducedMotion: boolean }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      progress.value = 0.78;
      return;
    }
    progress.value = withRepeat(
      withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.cubic) }),
      -1,
      false,
    );
  }, [progress, reducedMotion]);

  const style = useAnimatedStyle(() => {
    const phase = (index / 8) * Math.PI * 2;
    const cycle = progress.value % 1;
    const melt = cycle > 0.54 ? interpolate(cycle, [0.54, 0.78], [1, 0]) : 1;
    const release = cycle > 0.86 ? interpolate(cycle, [0.86, 1], [0, 1]) : 0;
    const radius = 78 * Math.max(melt, release);
    const angle = phase + cycle * Math.PI * 2;

    return {
      transform: [
        { translateX: Math.cos(angle) * radius },
        { translateY: Math.sin(angle) * radius },
        { scale: Math.max(0.15, Math.max(melt, release)) },
      ],
      opacity: Math.max(0, Math.max(melt, release)),
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: orbitColors[index],
          borderWidth: 1,
          borderColor: colors.borderStrong,
        },
        style,
      ]}
    />
  );
}

export function AgentUnification({ compact = false }: { compact?: boolean }) {
  const pulse = useSharedValue(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      setReducedMotion(enabled);
      if (!enabled) {
        pulse.value = withRepeat(
          withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
          -1,
          true,
        );
      }
    });
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(pulse.value, [0, 1], [1, 1.08]) }],
    opacity: interpolate(pulse.value, [0, 1], [0.5, 0.95]),
  }));

  return (
    <View
      style={{
        width: compact ? 180 : 240,
        height: compact ? 180 : 240,
        alignItems: "center",
        justifyContent: "center",
      }}
      accessibilityRole="image"
      accessibilityLabel="شعار مبيان"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <OrbitDot key={index} index={index} reducedMotion={reducedMotion} />
      ))}
      <Animated.View
        style={[
          {
            position: "absolute",
            width: compact ? 104 : 132,
            height: compact ? 104 : 132,
            borderRadius: compact ? 52 : 66,
            backgroundColor: colors.primarySoft,
          },
          pulseStyle,
        ]}
      />
      <MibyanLogo size={compact ? 82 : 104} />
    </View>
  );
}
