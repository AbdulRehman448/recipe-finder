"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "recipe-finder:favorites";
const EMPTY = [];
const listeners = new Set();
let cache = null;

function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getSnapshot() {
  if (cache === null) cache = read();
  return cache;
}

function getServerSnapshot() {
  return EMPTY;
}

function subscribe(listener) {
  listeners.add(listener);

  // Keep multiple tabs in sync.
  const onStorage = (event) => {
    if (event.key === KEY) {
      cache = read();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(ids) {
  cache = ids;
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Storage may be unavailable (private mode / quota). State still updates in memory.
  }
  listeners.forEach((listener) => listener());
}

export default function useFavorites() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Returns true when the recipe was added, false when removed.
  const toggle = useCallback((id) => {
    const current = getSnapshot();
    const exists = current.includes(id);
    write(exists ? current.filter((x) => x !== id) : [...current, id]);
    return !exists;
  }, []);

  return { ids, isFavorite: (id) => ids.includes(id), toggle };
}
