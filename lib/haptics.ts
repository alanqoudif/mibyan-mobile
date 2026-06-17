import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export function impact() {
  if (Platform.OS === "ios") {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}

export function notifySuccess() {
  if (Platform.OS === "ios") {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
}
