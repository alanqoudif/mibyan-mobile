import { Pressable, ScrollView, Text, View } from "react-native";
import { Link } from "expo-router";

import { SFSymbol } from "@/components/sf-symbol";
import { useTheme } from "@/theme/ThemeProvider";
import { fonts, radius } from "@/theme/tokens";

export default function ProjectsScreen() {
  const { theme } = useTheme();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 32 }}
    >
      <View
        style={{
          borderRadius: radius.xl,
          backgroundColor: theme.card,
          borderWidth: 1,
          borderColor: theme.border,
          padding: 22,
          gap: 14,
          alignItems: "center",
          boxShadow: theme.cardShadow,
          borderCurve: "continuous",
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: theme.primarySoft,
            alignItems: "center",
            justifyContent: "center",
            borderCurve: "continuous",
          }}
        >
          <SFSymbol name="folder.fill" size={28} tintColor={theme.primary} />
        </View>
        <Text selectable style={{ color: theme.foreground, fontFamily: fonts.arabicBold, fontSize: 20, textAlign: "center" }}>
          المشاريع
        </Text>
        <Text selectable style={{ color: theme.mutedForeground, fontFamily: fonts.arabic, fontSize: 15, textAlign: "center", lineHeight: 24 }}>
          شاشة المشاريع الأساسية جاهزة داخل الشريط الجانبي، ويمكنك أيضًا فتح قائمة المشاريع الحالية من واجهة التطوير.
        </Text>
        <Link href="/dev/projects" asChild>
          <Pressable
            style={{
              minHeight: 44,
              borderRadius: radius.pill,
              backgroundColor: theme.primary,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 18,
              borderCurve: "continuous",
            }}
          >
            <Text selectable style={{ color: theme.primaryForeground, fontFamily: fonts.arabicBold, fontSize: 15 }}>
              فتح قائمة المشاريع
            </Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  );
}
