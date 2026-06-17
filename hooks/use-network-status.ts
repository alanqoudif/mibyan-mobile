import { useEffect, useState } from "react";
import * as Network from "expo-network";

export function useNetworkStatus() {
  const [isOnline, setOnline] = useState(true);

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const state = await Network.getNetworkStateAsync();
      if (mounted) setOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
    };

    void check();
    const id = setInterval(check, 7000);

    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  return isOnline;
}
