import { createContext, PropsWithChildren, useCallback, useMemo, useState } from "react";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import { Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, fonts, shadows } from "@/theme/tokens";

type ToastContextValue = {
  showToast: (message: string) => void;
};

export const ToastContext = createContext<ToastContextValue>({
  showToast: () => undefined,
});

export function ToastProvider({ children }: PropsWithChildren) {
  const [message, setMessage] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const showToast = useCallback((nextMessage: string) => {
    setMessage(nextMessage);
    setTimeout(() => setMessage(null), 3200);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <Animated.View
          entering={FadeInDown.duration(180)}
          exiting={FadeOutUp.duration(150)}
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            top: insets.top + 10,
            zIndex: 50,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderRadius: 14,
            borderCurve: "continuous",
            boxShadow: shadows.soft,
          }}
        >
          <Text
            selectable
            style={{
              color: colors.foreground,
              fontFamily: fonts.arabic,
              textAlign: "right",
            }}
          >
            {message}
          </Text>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}
