import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import * as SplashScreen from "expo-splash-screen";

import { AgentUnification } from "@/components/agent-unification";
import { useAuth } from "@/hooks/use-auth";
import { getOnboardingComplete } from "@/lib/preferences";
import { useColors } from "@/providers/theme-provider";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function IndexRoute() {
  const { initializing, session, isGuest } = useAuth();
  const { colors } = useColors();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    void getOnboardingComplete().then((done) => {
      setOnboardingDone(done);
      void SplashScreen.hideAsync();
    });
  }, []);

  if (initializing || onboardingDone === null) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <Animated.View entering={FadeIn.duration(400)}>
          <AgentUnification compact />
        </Animated.View>
      </View>
    );
  }

  if (!onboardingDone) {
    return <Redirect href="/onboarding" />;
  }

  if (session || isGuest) {
    return <Redirect href="/chat" />;
  }

  return <Redirect href="/auth" />;
}
