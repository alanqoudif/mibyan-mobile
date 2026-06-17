import { useRef, useState } from "react";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeInRight } from "react-native-reanimated";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MibyanLogo } from "@/components/mibyan-logo";
import { setOnboardingComplete } from "@/lib/preferences";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

const slides = [
  { titleKey: "onboardingTitle1" as const, bodyKey: "onboardingBody1" as const },
  { titleKey: "onboardingTitle2" as const, bodyKey: "onboardingBody2" as const },
  { titleKey: "onboardingTitle3" as const, bodyKey: "onboardingBody3" as const },
];

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const { t, isRTL } = useLocale();
  const { colors } = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const finishing = useRef(false);

  async function finish() {
    if (finishing.current) return;
    finishing.current = true;
    await setOnboardingComplete();
    router.replace("/auth");
  }

  function next() {
    impact();
    if (index < slides.length - 1) {
      setIndex((value) => value + 1);
      return;
    }
    void finish();
  }

  const slide = slides[index];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}>
      <View style={{ flexDirection: isRTL ? "row-reverse" : "row", justifyContent: "space-between", paddingHorizontal: 20 }}>
        <Pressable onPress={() => void finish()} hitSlop={12}>
          <Text style={{ color: colors.secondaryForeground, fontFamily: fonts.arabic, fontSize: 15 }}>{t("skip")}</Text>
        </Pressable>
        <View style={{ flexDirection: isRTL ? "row-reverse" : "row", gap: 6 }}>
          {slides.map((_, dotIndex) => (
            <View
              key={dotIndex}
              style={{
                width: dotIndex === index ? 20 : 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: dotIndex === index ? colors.primary : colors.border,
              }}
            />
          ))}
        </View>
      </View>

      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28, gap: 28 }}>
        <Animated.View
          key={index}
          entering={FadeInRight.duration(260)}
          style={{
            width: 104,
            height: 104,
            borderRadius: 52,
            backgroundColor: colors.control,
            alignItems: "center",
            justifyContent: "center",
            borderCurve: "continuous",
          }}
        >
          <MibyanLogo size={72} />
        </Animated.View>
        <Animated.View key={`text-${index}`} entering={FadeIn.duration(360)} style={{ gap: 12, alignItems: "center" }}>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: fonts.arabicBold,
              fontSize: 30,
              letterSpacing: -0.3,
              textAlign: "center",
              maxWidth: width * 0.85,
            }}
          >
            {t(slide.titleKey)}
          </Text>
          <Text
            style={{
              color: colors.secondaryForeground,
              fontFamily: isRTL ? fonts.arabic : fonts.body,
              fontSize: 16,
              lineHeight: 24,
              textAlign: "center",
              maxWidth: width * 0.82,
            }}
          >
            {t(slide.bodyKey)}
          </Text>
        </Animated.View>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <Pressable
          onPress={next}
          style={{
            minHeight: 54,
            borderRadius: radius.pill,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
            borderCurve: "continuous",
          }}
        >
          <Text style={{ color: colors.inverseForeground, fontFamily: fonts.arabicBold, fontSize: 17 }}>
            {index === slides.length - 1 ? t("getStarted") : t("next")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
