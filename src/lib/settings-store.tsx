"use client";

// Gives Client Components the live store settings. The layout streams them in through <SettingsBridge>;
// until then the defaults from src/lib/settings.ts are used.
import { useEffect, useSyncExternalStore } from "react";
import { defaultSettings, type StoreSettings } from "./settings";

let current: StoreSettings = defaultSettings;
const listeners = new Set<() => void>();

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useSettings(): StoreSettings {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => defaultSettings,
  );
}

export function SettingsBridge({ value }: { value: StoreSettings }) {
  useEffect(() => {
    if (JSON.stringify(value) === JSON.stringify(current)) return;
    current = value;
    listeners.forEach((l) => l());
  }, [value]);
  return null;
}
