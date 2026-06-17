import { Pressable, ScrollView, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";

import { SFSymbol } from "@/components/sf-symbol";
import { impact, notifySuccess } from "@/lib/haptics";
import { submitAttachment } from "@/lib/chat-attachment";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

type AttachmentSheetProps = {
  onClose: () => void;
};

const quickActions = [
  { icon: "camera" as const, labelKey: "camera" as const, action: "camera" as const },
  { icon: "photo" as const, labelKey: "photos" as const, action: "photos" as const },
  { icon: "paperclip" as const, labelKey: "files" as const, action: "files" as const },
];

const features = [
  { icon: "paintpalette" as const, titleKey: "createImage" as const },
  { icon: "lightbulb" as const, titleKey: "deepThinking" as const },
  { icon: "globe" as const, titleKey: "webSearch" as const },
];

export function AttachmentSheet({ onClose }: AttachmentSheetProps) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();

  async function handleQuickAction(action: (typeof quickActions)[number]["action"]) {
    impact();

    if (action === "camera") {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return;
      const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
      if (!result.canceled) {
        submitAttachment(`صورة من الكاميرا: ${result.assets[0].fileName ?? "camera.jpg"}`);
        notifySuccess();
        onClose();
      }
      return;
    }

    if (action === "photos") {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return;
      const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
      if (!result.canceled) {
        submitAttachment(`صورة مرفقة: ${result.assets[0].fileName ?? "photo.jpg"}`);
        notifySuccess();
        onClose();
      }
      return;
    }

    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (!result.canceled) {
      submitAttachment(`ملف مرفق: ${result.assets[0].name}`);
      notifySuccess();
      onClose();
    }
  }

  function handleFeature(titleKey: (typeof features)[number]["titleKey"]) {
    impact();
    submitAttachment(t(titleKey));
    onClose();
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ flex: 1, backgroundColor: colors.elevated }}
      contentContainerStyle={{ paddingBottom: 32, paddingTop: 8 }}
    >
      <View style={{ alignItems: "center", paddingBottom: 12 }}>
        <View
          style={{
            width: 36,
            height: 4,
            borderRadius: 2,
            backgroundColor: colors.border,
          }}
        />
      </View>

      <Text
        style={{
          color: colors.foreground,
          fontFamily: fonts.arabicBold,
          fontSize: 17,
          textAlign: "center",
          marginBottom: 20,
        }}
      >
        {t("attachments")}
      </Text>

      <View
        style={{
          flexDirection: isRTL ? "row-reverse" : "row",
          justifyContent: "space-evenly",
          paddingHorizontal: 20,
          paddingBottom: 20,
        }}
      >
        {quickActions.map((item) => (
          <Pressable
            key={item.action}
            onPress={() => void handleQuickAction(item.action)}
            style={{ alignItems: "center", gap: 8, width: 88 }}
          >
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: radius.xl,
                backgroundColor: colors.control,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: "center",
                justifyContent: "center",
                borderCurve: "continuous",
              }}
            >
              <SFSymbol name={item.icon} size={26} tintColor={colors.primary} weight="medium" />
            </View>
            <Text
              style={{
                color: colors.foreground,
                fontFamily: fonts.arabic,
                fontSize: 13,
                textAlign: "center",
              }}
            >
              {t(item.labelKey)}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 20, marginBottom: 8 }} />

      <View style={{ paddingHorizontal: 8 }}>
        {features.map((item, index) => (
          <Pressable
            key={item.titleKey}
            onPress={() => handleFeature(item.titleKey)}
            style={{
              flexDirection: isRTL ? "row-reverse" : "row",
              alignItems: "center",
              gap: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderTopWidth: index === 0 ? 0 : 1,
              borderTopColor: colors.border,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: colors.control,
                alignItems: "center",
                justifyContent: "center",
                borderCurve: "continuous",
              }}
            >
              <SFSymbol name={item.icon} size={18} tintColor={colors.primary} weight="medium" />
            </View>
            <Text
              style={{
                flex: 1,
                color: colors.foreground,
                fontFamily: fonts.arabicBold,
                fontSize: 16,
                textAlign: isRTL ? "right" : "left",
              }}
            >
              {t(item.titleKey)}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
