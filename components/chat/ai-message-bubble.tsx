import { Text, View } from "react-native";
import Markdown from "react-native-markdown-display";

import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

import { StreamingText } from "./streaming-text";

type AIMessageBubbleProps = {
  content: string;
  streaming?: boolean;
  isRTL: boolean;
};

export function AIMessageBubble({ content, streaming, isRTL }: AIMessageBubbleProps) {
  const { colors, shadow } = useColors();
  const { t } = useLocale();

  const markdownStyles = {
    body: {
      color: colors.foreground,
      fontFamily: isRTL ? fonts.arabic : fonts.body,
      textAlign: (isRTL ? "right" : "left") as "right" | "left",
    },
    paragraph: { marginTop: 0, marginBottom: 8, lineHeight: 24 },
    code_inline: {
      backgroundColor: colors.card,
      color: colors.foreground,
      borderRadius: 6,
      paddingHorizontal: 4,
    },
    fence: {
      backgroundColor: colors.card,
      color: colors.foreground,
      borderRadius: radius.md,
      padding: 12,
    },
    code_block: {
      backgroundColor: colors.card,
      color: colors.foreground,
      borderRadius: radius.md,
      padding: 12,
    },
    bullet_list: { direction: (isRTL ? "rtl" : "ltr") as "rtl" | "ltr" },
    ordered_list: { direction: (isRTL ? "rtl" : "ltr") as "rtl" | "ltr" },
  };

  return (
    <View
      style={{
        backgroundColor: colors.assistantBubble,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.xl,
        paddingHorizontal: 14,
        paddingTop: 12,
        paddingBottom: 8,
        borderCurve: "continuous",
        boxShadow: shadow.bubble,
        gap: 6,
      }}
    >
      <View style={{ flexDirection: isRTL ? "row-reverse" : "row", alignItems: "center", gap: 8 }}>
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: colors.primarySoft,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: colors.primary, fontFamily: fonts.arabicBold, fontSize: 12 }}>م</Text>
        </View>
        <Text
          selectable
          style={{ color: colors.secondaryForeground, fontFamily: fonts.arabicBold, fontSize: 13 }}
        >
          {t("mibyan")}
        </Text>
      </View>
      {streaming && !content ? (
        <StreamingText text="..." isRTL={isRTL} />
      ) : streaming ? (
        <StreamingText text={content} isRTL={isRTL} />
      ) : (
        <Markdown style={markdownStyles}>{content || "..."}</Markdown>
      )}
    </View>
  );
}
