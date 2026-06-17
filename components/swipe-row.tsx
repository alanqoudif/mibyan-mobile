import { PropsWithChildren } from "react";
import { Pressable, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { SFSymbol } from "@/components/sf-symbol";
import { impact } from "@/lib/haptics";
import { colors, fonts } from "@/theme/tokens";

export function SwipeRow({ children, onDelete }: PropsWithChildren<{ onDelete: () => void }>) {
  const translateX = useSharedValue(0);

  const gesture = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onUpdate((event) => {
      translateX.value = Math.max(-96, Math.min(0, event.translationX));
    })
    .onEnd(() => {
      translateX.value = withSpring(translateX.value < -48 ? -86 : 0, { damping: 18 });
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={{ overflow: "hidden" }}>
      <View
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: 86,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Pressable
          onPress={() => {
            impact();
            onDelete();
          }}
          style={{
            width: 72,
            minHeight: 60,
            borderRadius: 12,
            backgroundColor: colors.destructive,
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            borderCurve: "continuous",
          }}
        >
          <SFSymbol name="trash.fill" size={18} tintColor={colors.inverseForeground} />
          <Text style={{ color: colors.inverseForeground, fontFamily: fonts.arabic, fontSize: 12 }}>حذف</Text>
        </Pressable>
      </View>
      <GestureDetector gesture={gesture}>
        <Animated.View style={style}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}
