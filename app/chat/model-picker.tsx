import { router } from "expo-router";

import { ModelPickerSheet } from "@/components/chat/model-picker-sheet";

export default function ModelPickerRoute() {
  function dismiss() {
    if (router.canGoBack()) {
      router.back();
    }
  }

  return <ModelPickerSheet onClose={dismiss} />;
}
