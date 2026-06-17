import { View } from "react-native";
import { Stack } from "expo-router";

import { NativeIconButton } from "@/components/native-icon-button";
import { useLocale } from "@/providers/locale-provider";

type ChatHeaderProps = {
  title: string;
  showHistory?: boolean;
  showBack?: boolean;
  onNewChat: () => void;
  onOpenHistory?: () => void;
};

export function ChatHeader({ title, showHistory, onNewChat, onOpenHistory }: ChatHeaderProps) {
  const { t } = useLocale();

  return (
    <Stack.Screen
      options={{
        title,
        headerRight: showHistory
          ? () => (
              <NativeIconButton
                icon="line.3.horizontal"
                onPress={onOpenHistory!}
                accessibilityLabel={t("history")}
                size={36}
                variant="subtle"
                style={{ marginHorizontal: 8 }}
              />
            )
          : undefined,
        headerLeft: () => (
          <NativeIconButton
            icon="square.and.pencil"
            onPress={onNewChat}
            accessibilityLabel={t("newChat")}
            size={36}
            variant="subtle"
            style={{ marginHorizontal: 8 }}
          />
        ),
      }}
    />
  );
}

/** Spacer for transparent header screens */
export function ChatHeaderSpacer() {
  return <View />;
}
