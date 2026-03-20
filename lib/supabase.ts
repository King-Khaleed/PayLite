import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

const SecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      // SecureStore has 2048 byte limit per key
      // Split large values across multiple keys
      if (value.length <= 2048) {
        await SecureStore.setItemAsync(key, value);
      } else {
        const chunks = Math.ceil(value.length / 2048);
        await SecureStore.setItemAsync(`${key}_chunks`, String(chunks));
        for (let i = 0; i < chunks; i++) {
          await SecureStore.setItemAsync(
            `${key}_chunk_${i}`,
            value.slice(i * 2048, (i + 1) * 2048),
          );
        }
      }
    } catch {
      // Silently fail — session will just not persist
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await SecureStore.deleteItemAsync(key);
      // Clean up any chunks
      const chunksKey = `${key}_chunks`;
      const chunksStr = await SecureStore.getItemAsync(chunksKey);
      if (chunksStr) {
        const chunks = parseInt(chunksStr, 10);
        for (let i = 0; i < chunks; i++) {
          await SecureStore.deleteItemAsync(`${key}_chunk_${i}`);
        }
        await SecureStore.deleteItemAsync(chunksKey);
      }
    } catch {}
  },
};

// Override getItem to reassemble chunks
const ChunkedSecureStoreAdapter = {
  ...SecureStoreAdapter,
  getItem: async (key: string): Promise<string | null> => {
    try {
      // Try direct first
      const direct = await SecureStore.getItemAsync(key);
      if (direct !== null) return direct;
      // Try chunked
      const chunksStr = await SecureStore.getItemAsync(`${key}_chunks`);
      if (!chunksStr) return null;
      const chunks = parseInt(chunksStr, 10);
      let value = "";
      for (let i = 0; i < chunks; i++) {
        const chunk = await SecureStore.getItemAsync(`${key}_chunk_${i}`);
        if (chunk === null) return null;
        value += chunk;
      }
      return value;
    } catch {
      return null;
    }
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: ChunkedSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
