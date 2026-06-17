import { TextInput, View } from "react-native";
import type { RefObject } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { NativeIconButton } from "@/components/native-icon-button";
import { colors, fonts, radius, shadows } from "@/theme/tokens";

type ChatInputBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onAttach: () => void;
  inputRef?: RefObject<TextInput | null>;
  disabled?: boolean;
  streaming?: boolean;
};

export function ChatInputBar({
  value,
  onChangeText,
  onSend,
  onAttach,
  inputRef,
  disabled,
  streaming,
}: ChatInputBarProps) {
  const insets = useSafeAreaInsets();
  const canSend = value.trim().length > 0 && !disabled && !streaming;

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 12),
        backgroundColor: "transparent",
      }}
    >
      <View
        style={{
          flexDirection: "row-reverse",
          alignItems: "flex-end",
          gap: 8,
          borderRadius: radius.pill,
          backgroundColor: colors.input,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 6,
          paddingVertical: 6,
          minHeight: 52,
          boxShadow: shadows.input,
          borderCurve: "continuous",
        }}
      >
        <NativeIconButton
          icon="plus"
          onPress={onAttach}
          size={36}
          variant="plain"
          accessibilityLabel="إرفاق"
        />

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder="اسأل مبيان"
          placeholderTextColor={colors.mutedForeground}
          multiline
          textAlign="right"
          style={{
            flex: 1,
            minHeight: 36,
            maxHeight: 120,
            color: colors.foreground,
            fontFamily: fonts.arabic,
            fontSize: 16,
            paddingTop: 8,
            paddingBottom: 8,
            paddingHorizontal: 4,
            textAlignVertical: "center",
          }}
          onSubmitEditing={onSend}
          blurOnSubmit={false}
        />

        {canSend ? (
          <NativeIconButton
            icon="arrow.up"
            onPress={onSend}
            size={36}
            variant="filled"
            accessibilityLabel="إرسال"
          />
        ) : (
          <NativeIconButton
            icon="mic"
            onPress={() => {}}
            size={36}
            variant="plain"
            disabled
            accessibilityLabel="إدخال صوتي"
          />
        )}
      </View>
    </View>
  );
}
