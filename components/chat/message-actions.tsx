import { useState } from "react";
import { Pressable, Share, View } from "react-native";
import * as Clipboard from "expo-clipboard";

import { SFSymbol } from "@/components/sf-symbol";
import { impact } from "@/lib/haptics";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { useToast } from "@/hooks/use-toast";

type MessageActionsProps = {
  content: string;
  onRegenerate?: () => void;
  isRTL: boolean;
};

type Feedback = "like" | "dislike" | null;

export function MessageActions({ content, onRegenerate, isRTL }: MessageActionsProps) {
  const { colors } = useColors();
  const { t } = useLocale();
  const { showToast } = useToast();
  const [feedback, setFeedback] = useState<Feedback>(null);

  async function copyMessage() {
    impact();
    await Clipboard.setStringAsync(content);
    showToast(t("copied"));
  }

  async function shareMessage() {
    impact();
    try {
      await Share.share({ message: content });
    } catch {
      // dismissed
    }
  }

  function toggleFeedback(value: Feedback) {
    impact();
    setFeedback((current) => (current === value ? null : value));
  }

  const actions = [
    { key: "copy", icon: "doc.on.doc" as const, onPress: copyMessage, active: false },
    ...(onRegenerate
      ? [{ key: "regenerate", icon: "arrow.clockwise" as const, onPress: onRegenerate, active: false }]
      : []),
    {
      key: "like",
      icon: feedback === "like" ? ("hand.thumbsup.fill" as const) : ("hand.thumbsup" as const),
      onPress: () => toggleFeedback("like"),
      active: feedback === "like",
    },
    {
      key: "dislike",
      icon: feedback === "dislike" ? ("hand.thumbsdown.fill" as const) : ("hand.thumbsdown" as const),
      onPress: () => toggleFeedback("dislike"),
      active: feedback === "dislike",
    },
    { key: "share", icon: "square.and.arrow.up" as const, onPress: shareMessage, active: false },
  ];

  return (
    <View
      style={{
        flexDirection: isRTL ? "row-reverse" : "row",
        alignItems: "center",
        gap: 4,
        marginTop: 4,
        marginBottom: 8,
      }}
    >
      {actions.map((action) => (
        <Pressable
          key={action.key}
          onPress={action.onPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(action.key as "copy" | "regenerate" | "like" | "dislike" | "share")}
          style={{
            width: 34,
            height: 34,
            borderRadius: 17,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: action.active ? colors.primarySoft : "transparent",
          }}
        >
          <SFSymbol
            name={action.icon}
            size={16}
            tintColor={action.active ? colors.primary : colors.muted}
            weight="medium"
          />
        </Pressable>
      ))}
    </View>
  );
}
