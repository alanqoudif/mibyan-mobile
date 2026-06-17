import { useEffect, useState } from "react";
import { useNavigation } from "expo-router";

type HeaderSearchOptions = {
  placeholder?: string;
  hideWhenScrolling?: boolean;
};

export function useHeaderSearch(options: HeaderSearchOptions = {}) {
  const [search, setSearch] = useState("");
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      headerSearchBarOptions: {
        placeholder: options.placeholder ?? "بحث",
        hideWhenScrolling: options.hideWhenScrolling ?? true,
        onChangeText: (event: { nativeEvent: { text: string } }) => {
          setSearch(event.nativeEvent.text);
        },
        onCancelButtonPress: () => {
          setSearch("");
        },
      },
    });
  }, [navigation, options.hideWhenScrolling, options.placeholder]);

  return search;
}
