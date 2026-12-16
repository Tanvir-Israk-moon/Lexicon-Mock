"use client";

import type { Attempt } from "./types";

// Attempts are kept in the browser for now. Swap these functions for API calls
// once the platform has a database and student accounts.
const KEY = "lexicon-mock:attempts";

export function loadAttempts(): Attempt[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Attempt[];
  } catch {
    return [];
  }
}

export function saveAttempt(a: Attempt) {
  const all = loadAttempts().filter((x) => x.id !== a.id);
  all.unshift(a);
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function getAttempt(id: string): Attempt | undefined {
  return loadAttempts().find((a) => a.id === id);
}

export function deleteAttempt(id: string) {
  localStorage.setItem(KEY, JSON.stringify(loadAttempts().filter((a) => a.id !== id)));
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
