import { router } from "expo-router";

import { AttachmentSheet } from "@/components/chat/attachment-sheet";

export default function ChatAttachmentsRoute() {
  function dismiss() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/chat");
  }

  return <AttachmentSheet onClose={dismiss} />;
}
