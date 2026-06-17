import { TextInput, View } from "react-native";
import type { RefObject } from "react";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NativeIconButton } from "@/components/native-icon-button";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

import { SendButton } from "./send-button";
import { StopGeneratingButton } from "./stop-generating-button";

type ChatComposerProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onStop: () => void;
  onAttach?: () => void;
  inputRef?: RefObject<TextInput | null>;
  disabled?: boolean;
  streaming?: boolean;
};

export function ChatComposer({
  value,
  onChangeText,
  onSend,
  onStop,
  onAttach,
  inputRef,
  disabled,
  streaming,
}: ChatComposerProps) {
  const insets = useSafeAreaInsets();
  const { colors, shadow } = useColors();
  const { t, isRTL } = useLocale();
  const canSend = value.trim().length > 0 && !disabled && !streaming;

  function openVoice() {
    impact();
    router.push("/chat/voice");
  }

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: Math.max(insets.bottom, 12),
        backgroundColor: colors.bg,
      }}
    >
      <View
        style={{
          flexDirection: isRTL ? "row-reverse" : "row",
          alignItems: "flex-end",
          gap: 6,
          borderRadius: radius.xl,
          backgroundColor: colors.input,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 7,
          paddingVertical: 6,
          minHeight: 52,
          boxShadow: shadow.input,
          borderCurve: "continuous",
        }}
      >
        {onAttach ? (
          <NativeIconButton
            icon="plus"
            onPress={onAttach}
            size={36}
            variant="plain"
            accessibilityLabel={t("attach")}
          />
        ) : null}

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={t("typeMessage")}
          placeholderTextColor={colors.mutedForeground}
          multiline
          textAlign={isRTL ? "right" : "left"}
          style={{
            flex: 1,
            minHeight: 36,
            maxHeight: 120,
            color: colors.foreground,
            fontFamily: isRTL ? fonts.arabic : fonts.body,
            fontSize: 16,
            paddingTop: 8,
            paddingBottom: 8,
            paddingHorizontal: 4,
            textAlignVertical: "center",
          }}
          onSubmitEditing={onSend}
          blurOnSubmit={false}
          editable={!disabled}
        />

        {streaming ? (
          <StopGeneratingButton onPress={onStop} />
        ) : canSend ? (
          <SendButton onPress={onSend} />
        ) : (
          <NativeIconButton
            icon="mic"
            onPress={openVoice}
            size={36}
            variant="plain"
            accessibilityLabel={t("voiceMode")}
          />
        )}
      </View>
    </View>
  );
}
