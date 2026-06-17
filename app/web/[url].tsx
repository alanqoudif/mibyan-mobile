import { useMemo } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { WebView } from "react-native-webview";

import { colors } from "@/theme/tokens";

export default function WebModal() {
  const { url } = useLocalSearchParams<{ url: string }>();
  const decodedUrl = useMemo(() => {
    try {
      return decodeURIComponent(url);
    } catch {
      return "https://mibyan.om";
    }
  }, [url]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <WebView
        source={{ uri: decodedUrl }}
        style={{ flex: 1, backgroundColor: colors.bg }}
        startInLoadingState
        contentInsetAdjustmentBehavior="automatic"
      />
    </View>
  );
}
