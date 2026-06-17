import { useLayoutEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useNavigation } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useQuery } from "@tanstack/react-query";

import { SFSymbol } from "@/components/sf-symbol";
import { Skeleton } from "@/components/skeleton";
import { relativeArabicTime } from "@/lib/dates";
import { supabase } from "@/lib/supabase";
import { colors, fonts, radius, shadows } from "@/theme/tokens";
import type { Project } from "@/types/models";

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const projectQuery = useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*").eq("id", id).single();
      if (error) throw error;
      return data as Project;
    },
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: projectQuery.data?.title || "مشروع",
    });
  }, [navigation, projectQuery.data?.title]);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: colors.surface }}
      contentContainerStyle={{ padding: 18, gap: 16 }}
    >
      {projectQuery.isLoading ? (
        <>
          <Skeleton height={96} />
          <Skeleton height={180} />
        </>
      ) : (
        <View style={{ gap: 16 }}>
          <Animated.View
            entering={FadeInDown.duration(280)}
            style={{
              borderRadius: radius.lg,
              backgroundColor: colors.elevated,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 18,
              gap: 12,
              borderCurve: "continuous",
              boxShadow: shadows.soft,
            }}
          >
            <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: 10 }}>
              <SFSymbol name="sparkles" size={24} tintColor={colors.primary} />
              <Text selectable style={{ color: colors.foreground, fontFamily: fonts.arabicBold, fontSize: 24 }}>
                {projectQuery.data?.title || "مشروع"}
              </Text>
            </View>
            <Text selectable style={{ color: colors.secondaryForeground, fontFamily: fonts.arabic, textAlign: "right" }}>
              آخر تحديث {projectQuery.data ? relativeArabicTime(projectQuery.data.updated_at) : ""}
            </Text>
          </Animated.View>
          <Animated.View
            entering={FadeInDown.delay(80).duration(280)}
            style={{
              borderRadius: radius.lg,
              backgroundColor: colors.elevated,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 18,
              gap: 10,
              borderCurve: "continuous",
            }}
          >
            <Text
              selectable
              style={{ color: colors.primaryGlow, fontFamily: fonts.arabicBold, fontSize: 18, textAlign: "right" }}
            >
              التفاصيل
            </Text>
            <Text
              selectable
              style={{ color: colors.foreground, fontFamily: fonts.arabic, lineHeight: 26, textAlign: "right" }}
            >
              {projectQuery.data?.description || projectQuery.data?.status || "لا توجد تفاصيل إضافية بعد."}
            </Text>
          </Animated.View>
        </View>
      )}
    </ScrollView>
  );
}
