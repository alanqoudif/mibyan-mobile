import { createContext, PropsWithChildren, useEffect, useMemo, useState } from "react";
import { Session, User } from "@supabase/supabase-js";

import { getGuestMode, setGuestMode as persistGuestMode } from "@/lib/preferences";
import { supabase } from "@/lib/supabase";

type AuthContextValue = {
  initializing: boolean;
  session: Session | null;
  user: User | null;
  isGuest: boolean;
  enterGuestMode: () => Promise<void>;
  exitGuestMode: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue>({
  initializing: true,
  session: null,
  user: null,
  isGuest: false,
  enterGuestMode: async () => {},
  exitGuestMode: async () => {},
});

export function AuthProvider({ children }: PropsWithChildren) {
  const [initializing, setInitializing] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    let mounted = true;

    Promise.all([supabase.auth.getSession(), getGuestMode()]).then(([{ data }, guest]) => {
      if (!mounted) return;
      setSession(data.session);
      setIsGuest(guest && !data.session);
      setInitializing(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) setIsGuest(false);
      setInitializing(false);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function enterGuestMode() {
    await persistGuestMode(true);
    setIsGuest(true);
  }

  async function exitGuestMode() {
    await persistGuestMode(false);
    setIsGuest(false);
  }

  const value = useMemo(
    () => ({
      initializing,
      session,
      user: session?.user ?? null,
      isGuest,
      enterGuestMode,
      exitGuestMode,
    }),
    [initializing, session, isGuest],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
