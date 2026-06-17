import type { PropsWithChildren } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";

type AnimatedListItemProps = PropsWithChildren<{
  index?: number;
  delay?: number;
}>;

export function AnimatedListItem({ children, index = 0, delay = 40 }: AnimatedListItemProps) {
  return (
    <Animated.View entering={FadeInDown.delay(index * delay).duration(280).springify()}>
      {children}
    </Animated.View>
  );
}
