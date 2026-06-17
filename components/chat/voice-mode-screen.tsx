import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

import { SafeScreen } from "@/components/safe-screen";
import { SFSymbol } from "@/components/sf-symbol";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts } from "@/theme/tokens";

type VoiceModeScreenProps = {
  onTranscript?: (text: string) => void;
};

export function VoiceModeScreen({ onTranscript }: VoiceModeScreenProps) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();
  const [listening, setListening] = useState(false);
  const pulse = useSharedValue(1);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: 2 - pulse.value,
  }));

  function toggleListening() {
    impact();
    if (listening) {
      setListening(false);
      pulse.value = 1;
      onTranscript?.("مرحباً مبيان، أحتاج مساعدة في مهمة جديدة");
      router.back();
      return;
    }

    setListening(true);
    pulse.value = withRepeat(withTiming(1.35, { duration: 900 }), -1, true);
  }

  function close() {
    impact();
    router.back();
  }

  return (
    <SafeScreen edges={["top", "bottom"]}>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <View style={{ alignItems: isRTL ? "flex-start" : "flex-end", padding: 16 }}>
          <Pressable onPress={close} hitSlop={12}>
            <SFSymbol name="xmark" size={20} tintColor={colors.foreground} weight="medium" />
          </Pressable>
        </View>

        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 24, paddingHorizontal: 32 }}>
          <Animated.View entering={FadeIn.duration(300)}>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: fonts.arabicBold,
                fontSize: 24,
                textAlign: "center",
              }}
            >
              {t("voiceMode")}
            </Text>
            <Text
              style={{
                color: colors.secondaryForeground,
                fontFamily: isRTL ? fonts.arabic : fonts.body,
                fontSize: 15,
                textAlign: "center",
                marginTop: 8,
                lineHeight: 22,
              }}
            >
              {t("voiceModeHint")}
            </Text>
          </Animated.View>

          <View style={{ alignItems: "center", justifyContent: "center", width: 160, height: 160 }}>
            {listening ? (
              <Animated.View
                style={[
                  {
                    position: "absolute",
                    width: 140,
                    height: 140,
                    borderRadius: 70,
                    backgroundColor: colors.primarySoft,
                  },
                  pulseStyle,
                ]}
              />
            ) : null}
            <Pressable
              onPress={toggleListening}
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                backgroundColor: listening ? colors.primary : colors.input,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <SFSymbol
                name={listening ? "stop.fill" : "mic.fill"}
                size={36}
                tintColor={listening ? colors.inverseForeground : colors.foreground}
              />
            </Pressable>
          </View>

          <Text style={{ color: colors.secondaryForeground, fontFamily: fonts.arabic, fontSize: 15 }}>
            {listening ? t("listening") : t("tapToSpeak")}
          </Text>
        </View>
      </View>
    </SafeScreen>
  );
}
