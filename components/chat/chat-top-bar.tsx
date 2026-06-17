import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NativeIconButton } from "@/components/native-icon-button";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts } from "@/theme/tokens";

type ChatTopBarProps = {
  title: string;
  onOpenMenu: () => void;
  onNewChat: () => void;
  onTitlePress?: () => void;
};

export function ChatTopBar({ title, onOpenMenu, onNewChat, onTitlePress }: ChatTopBarProps) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flexDirection: isRTL ? "row-reverse" : "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 8,
        paddingTop: insets.top + 4,
        paddingBottom: 6,
        minHeight: 48 + insets.top,
        backgroundColor: colors.bg,
      }}
    >
      <NativeIconButton
        icon="line.3.horizontal"
        onPress={onOpenMenu}
        accessibilityLabel={t("menu")}
        size={40}
        variant="plain"
      />

      <Pressable
        onPress={onTitlePress}
        disabled={!onTitlePress}
        style={{ flex: 1, alignItems: "center", paddingHorizontal: 8 }}
        hitSlop={8}
      >
        <Text
          numberOfLines={1}
          style={{
            color: colors.foreground,
            fontFamily: fonts.arabicBold,
            fontSize: 16,
            textAlign: "center",
          }}
        >
          {title}
        </Text>
      </Pressable>

      <NativeIconButton
        icon="square.and.pencil"
        onPress={onNewChat}
        accessibilityLabel={t("newChat")}
        size={40}
        variant="plain"
      />
    </View>
  );
}
