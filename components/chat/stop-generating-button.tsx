import { NativeIconButton } from "@/components/native-icon-button";
import { useLocale } from "@/providers/locale-provider";

type StopGeneratingButtonProps = {
  onPress: () => void;
};

export function StopGeneratingButton({ onPress }: StopGeneratingButtonProps) {
  const { t } = useLocale();

  return (
    <NativeIconButton
      icon="stop.fill"
      onPress={onPress}
      size={36}
      variant="filled"
      accessibilityLabel={t("stop")}
    />
  );
}
