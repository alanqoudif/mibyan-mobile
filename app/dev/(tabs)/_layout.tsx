import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { NativeTabs, Icon, Label, VectorIcon } from "expo-router/unstable-native-tabs";

import { useLocale } from "@/providers/locale-provider";
import { useColors } from "@/providers/theme-provider";
import { fonts } from "@/theme/tokens";

export default function TabLayout() {
  const { colors } = useColors();
  const { t } = useLocale();

  return (
    <NativeTabs
      tintColor={colors.primary}
      labelStyle={{ fontFamily: fonts.arabic, fontSize: 11 }}
      minimizeBehavior="onScrollDown"
    >
      <NativeTabs.Trigger name="home">
        <Icon
          sf={{ default: "house", selected: "house.fill" }}
          androidSrc={<VectorIcon family={MaterialCommunityIcons} name="home-outline" />}
        />
        <Label>{t("home")}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="projects">
        <Icon
          sf={{ default: "clock", selected: "clock.fill" }}
          androidSrc={<VectorIcon family={MaterialCommunityIcons} name="history" />}
        />
        <Label>{t("history")}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <Icon
          sf={{ default: "gearshape", selected: "gearshape.fill" }}
          androidSrc={<VectorIcon family={MaterialCommunityIcons} name="cog-outline" />}
        />
        <Label>{t("settings")}</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
