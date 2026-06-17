import { createClient } from "@supabase/supabase-js";

export async function verifyBearerToken(authorization: string | null) {
  if (!authorization?.startsWith("Bearer ")) {
    return { userId: undefined as string | undefined };
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token) return { userId: undefined };

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return { userId: undefined };
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return { error: "auth" as const };
  }

  return { userId: data.user.id };
}
