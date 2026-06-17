import { QueryClient, QueryClientProvider, onlineManager } from "@tanstack/react-query";
import { PropsWithChildren, useEffect, useState } from "react";
import * as Network from "expo-network";

export function AppQueryProvider({ children }: PropsWithChildren) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 2,
            staleTime: 1000 * 30,
          },
        },
      }),
  );

  useEffect(() => {
    const id = setInterval(async () => {
      const state = await Network.getNetworkStateAsync();
      onlineManager.setOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
    }, 7000);

    return () => clearInterval(id);
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
