import { NativeIconButton } from "@/components/native-icon-button";
import { useLocale } from "@/providers/locale-provider";

type SendButtonProps = {
  onPress: () => void;
  disabled?: boolean;
};

export function SendButton({ onPress, disabled }: SendButtonProps) {
  const { t } = useLocale();

  return (
    <NativeIconButton
      icon="arrow.up"
      onPress={onPress}
      size={36}
      variant="filled"
      disabled={disabled}
      accessibilityLabel={t("send")}
    />
  );
}
