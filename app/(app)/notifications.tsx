import { ScrollView, Text, View } from "react-native";

import { SFSymbol } from "@/components/sf-symbol";
import { useTheme } from "@/theme/ThemeProvider";
import { fonts, radius } from "@/theme/tokens";

export default function NotificationsScreen() {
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
          <SFSymbol name="bell.fill" size={28} tintColor={theme.primary} />
        </View>
        <Text selectable style={{ color: theme.foreground, fontFamily: fonts.arabicBold, fontSize: 20, textAlign: "center" }}>
          الإشعارات
        </Text>
        <Text selectable style={{ color: theme.mutedForeground, fontFamily: fonts.arabic, fontSize: 15, textAlign: "center", lineHeight: 24 }}>
          لا توجد إشعارات حالية. سيظهر هنا كل جديد متعلق بالمحادثات والمشاريع عند تفعيل هذه الميزة.
        </Text>
      </View>
    </ScrollView>
  );
}

