import { TextInput, View } from "react-native";

import { SFSymbol } from "@/components/sf-symbol";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

type SearchChatsInputProps = {
  value: string;
  onChangeText: (text: string) => void;
};

export function SearchChatsInput({ value, onChangeText }: SearchChatsInputProps) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();

  return (
    <View
      style={{
        flexDirection: isRTL ? "row-reverse" : "row",
        alignItems: "center",
        gap: 8,
        marginHorizontal: 18,
        marginBottom: 12,
        paddingHorizontal: 12,
        minHeight: 40,
        borderRadius: radius.pill,
        backgroundColor: colors.control,
        borderWidth: 1,
        borderColor: colors.border,
        borderCurve: "continuous",
      }}
    >
      <SFSymbol name="magnifyingglass" size={16} tintColor={colors.mutedForeground} weight="medium" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t("searchChats")}
        placeholderTextColor={colors.mutedForeground}
        textAlign={isRTL ? "right" : "left"}
        style={{
          flex: 1,
          color: colors.foreground,
          fontFamily: isRTL ? fonts.arabic : fonts.body,
          fontSize: 16,
          paddingVertical: 8,
        }}
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
    </View>
  );
}
