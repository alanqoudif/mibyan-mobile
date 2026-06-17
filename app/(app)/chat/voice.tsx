import { useEffect } from "react";
import { router } from "expo-router";

import { VoiceModeScreen } from "@/components/chat/voice-mode-screen";

export default function VoiceRoute() {
  return (
    <VoiceModeScreen
      onTranscript={(text) => {
        router.replace({ pathname: "/chat", params: { prompt: text } });
      }}
    />
  );
}
