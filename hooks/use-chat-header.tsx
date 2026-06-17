import { useCallback, useLayoutEffect } from "react";
import { Pressable, View } from "react-native";
import { router, useNavigation } from "expo-router";

import { NativeIconButton } from "@/components/native-icon-button";
import { impact } from "@/lib/haptics";

export function useChatHeader(title: string, onNewChat?: () => void) {
  const navigation = useNavigation();

  const startNewChat = useCallback(() => {
    impact();
    if (onNewChat) {
      onNewChat();
      return;
    }
    router.replace("/chat");
  }, [onNewChat]);

  const openHistory = useCallback(() => {
    impact();
    router.push("/dev/(tabs)/projects");
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      title,
      headerLargeTitle: false,
      headerLeft: () => (
        <NativeIconButton
          icon="line.3.horizontal"
          onPress={openHistory}
          accessibilityLabel="السجل"
          size={38}
        />
      ),
      headerRight: () => (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <NativeIconButton
            icon="square.and.pencil"
            onPress={startNewChat}
            accessibilityLabel="محادثة جديدة"
            size={38}
          />
        </View>
      ),
    });
  }, [navigation, openHistory, startNewChat, title]);
}
