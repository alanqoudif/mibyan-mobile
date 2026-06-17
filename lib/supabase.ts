import "react-native-url-polyfill/auto";

import { AppState } from "react-native";
import * as SecureStore from "expo-secure-store";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase environment variables are missing.");
}

const secureStoreChunkSize = 2000;

async function readSecureItem(key: string) {
  const chunkCountRaw = await SecureStore.getItemAsync(`${key}__chunks`);
  if (!chunkCountRaw) {
    return SecureStore.getItemAsync(key);
  }

  const chunkCount = Number(chunkCountRaw);
  if (!Number.isFinite(chunkCount) || chunkCount <= 0) {
    return null;
  }

  const chunks: string[] = [];
  for (let index = 0; index < chunkCount; index += 1) {
    const chunk = await SecureStore.getItemAsync(`${key}__${index}`);
    if (!chunk) return null;
    chunks.push(chunk);
  }

  return chunks.join("");
}

async function writeSecureItem(key: string, value: string) {
  await deleteSecureItem(key);

  if (value.length <= secureStoreChunkSize) {
    await SecureStore.setItemAsync(key, value);
    return;
  }

  const chunkCount = Math.ceil(value.length / secureStoreChunkSize);
  for (let index = 0; index < chunkCount; index += 1) {
    const start = index * secureStoreChunkSize;
    const end = start + secureStoreChunkSize;
    await SecureStore.setItemAsync(`${key}__${index}`, value.slice(start, end));
  }
  await SecureStore.setItemAsync(`${key}__chunks`, String(chunkCount));
}

async function deleteSecureItem(key: string) {
  await SecureStore.deleteItemAsync(key);

  const chunkCountRaw = await SecureStore.getItemAsync(`${key}__chunks`);
  if (!chunkCountRaw) return;

  const chunkCount = Number(chunkCountRaw);
  if (Number.isFinite(chunkCount) && chunkCount > 0) {
    for (let index = 0; index < chunkCount; index += 1) {
      await SecureStore.deleteItemAsync(`${key}__${index}`);
    }
  }
  await SecureStore.deleteItemAsync(`${key}__chunks`);
}

const secureStorage = {
  getItem: (key: string) => readSecureItem(key),
  setItem: (key: string, value: string) => writeSecureItem(key, value),
  removeItem: (key: string) => deleteSecureItem(key),
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: secureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
