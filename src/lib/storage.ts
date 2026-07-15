// src/lib/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * AsyncStorage v3 throws an `AsyncStorageError` ("Native module is null")
 * whenever the native module isn't linked in the running build (e.g. a dev
 * build that wasn't rebuilt after installing the package). Those rejections
 * surface as unhandled promise errors and crash the app.
 *
 * To stay resilient we keep an in-memory map and, on every operation, try the
 * native layer first and silently fall back to memory when it's unavailable.
 * The app keeps working and persistence is restored automatically once the
 * native module is present again (after a rebuild).
 */
const memoryStore = new Map<string, string>();

let nativeUsable: boolean | null = null;

function markNativeStatus(ok: boolean) {
  nativeUsable = ok;
}

async function nativeGet(key: string): Promise<string | null> {
  try {
    const value = await AsyncStorage.getItem(key);
    markNativeStatus(true);
    return value;
  } catch (error) {
    markNativeStatus(false);
    console.warn(`[storage] native get failed for "${key}", using memory:`, error);
    return memoryStore.get(key) ?? null;
  }
}

async function nativeSet(key: string, value: string): Promise<void> {
  memoryStore.set(key, value);
  try {
    await AsyncStorage.setItem(key, value);
    markNativeStatus(true);
  } catch (error) {
    markNativeStatus(false);
    console.warn(`[storage] native set failed for "${key}", using memory:`, error);
  }
}

async function nativeRemove(key: string): Promise<void> {
  memoryStore.delete(key);
  try {
    await AsyncStorage.removeItem(key);
    markNativeStatus(true);
  } catch (error) {
    markNativeStatus(false);
    console.warn(`[storage] native remove failed for "${key}", using memory:`, error);
  }
}

const storage = {
  get<T>(key: string): Promise<T | null> {
    return nativeGet(key).then((value) => {
      if (value === null) return null;
      try {
        return JSON.parse(value) as T;
      } catch {
        return null;
      }
    });
  },

  set<T>(key: string, value: T): Promise<void> {
    return nativeSet(key, JSON.stringify(value));
  },

  remove(key: string): Promise<void> {
    return nativeRemove(key);
  },

  clear(key: string): Promise<void> {
    return this.remove(key);
  },

  async clearAll(): Promise<void> {
    memoryStore.clear();
    try {
      await AsyncStorage.clear();
      markNativeStatus(true);
    } catch (error) {
      markNativeStatus(false);
      console.warn("[storage] native clearAll failed:", error);
    }
  },

  async merge<T extends object>(key: string, value: Partial<T>): Promise<void> {
    const existing = (await this.get<T>(key)) ?? ({} as T);
    return this.set(key, { ...existing, ...value });
  },

  async getAllKeys(): Promise<string[]> {
    if (nativeUsable === false) return Array.from(memoryStore.keys());
    try {
      const keys = await AsyncStorage.getAllKeys();
      markNativeStatus(true);
      return [...keys];
    } catch (error) {
      markNativeStatus(false);
      console.warn("[storage] native getAllKeys failed:", error);
      return Array.from(memoryStore.keys());
    }
  },

  async multiGet<T = unknown>(keys: string[]): Promise<Record<string, T | null>> {
    const result: Record<string, T | null> = {};
    await Promise.all(
      keys.map(async (key) => {
        result[key] = (await this.get<T>(key)) as T | null;
      })
    );
    return result;
  },

  async multiRemove(keys: string[]): Promise<void> {
    await Promise.all(keys.map((key) => this.remove(key)));
  },

  async has(key: string): Promise<boolean> {
    return (await nativeGet(key)) !== null;
  },

  // Zustand persist compatibility (StateStorage interface)
  getItem: (name: string): Promise<string | null> => nativeGet(name),
  setItem: (name: string, value: string): Promise<void> => nativeSet(name, value),
  removeItem: (name: string): Promise<void> => nativeRemove(name),
};

export default storage;
