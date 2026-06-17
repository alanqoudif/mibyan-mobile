import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { SFSymbol } from "@/components/sf-symbol";
import { impact } from "@/lib/haptics";
import {
  getModelPreference,
  setModelPreference,
  type ModelPreference,
} from "@/lib/preferences";
import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts, radius } from "@/theme/tokens";

type ModelPickerSheetProps = {
  onClose: () => void;
  onSelect?: (model: ModelPreference) => void;
};

const models: { id: ModelPreference; labelKey: "modelDefault" | "modelFast" | "modelDeep" }[] = [
  { id: "default", labelKey: "modelDefault" },
  { id: "fast", labelKey: "modelFast" },
  { id: "deep", labelKey: "modelDeep" },
];

export function ModelPickerSheet({ onClose, onSelect }: ModelPickerSheetProps) {
  const { colors } = useColors();
  const { t, isRTL } = useLocale();
  const [selected, setSelected] = useState<ModelPreference>("default");

  useEffect(() => {
    void getModelPreference().then(setSelected);
  }, []);

  async function pick(model: ModelPreference) {
    impact();
    setSelected(model);
    await setModelPreference(model);
    onSelect?.(model);
    onClose();
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.elevated, paddingTop: 8, paddingBottom: 24 }}>
      <View style={{ alignItems: "center", paddingBottom: 12 }}>
        <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border }} />
      </View>

      <Text
        style={{
          color: colors.foreground,
          fontFamily: fonts.arabicBold,
          fontSize: 17,
          textAlign: "center",
          marginBottom: 16,
        }}
      >
        {t("modelPicker")}
      </Text>

      {models.map((model, index) => {
        const active = selected === model.id;
        return (
          <Pressable
            key={model.id}
            onPress={() => void pick(model.id)}
            style={{
              flexDirection: isRTL ? "row-reverse" : "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 20,
              paddingVertical: 16,
              borderTopWidth: index === 0 ? 0 : 1,
              borderTopColor: colors.border,
              backgroundColor: active ? colors.control : "transparent",
            }}
          >
            <Text
              style={{
                color: colors.foreground,
                fontFamily: active ? fonts.arabicBold : fonts.arabic,
                fontSize: 16,
              }}
            >
              {t(model.labelKey)}
            </Text>
            {active ? (
              <SFSymbol name="checkmark" size={18} tintColor={colors.primary} weight="semibold" />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
