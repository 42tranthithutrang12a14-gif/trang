import { useCallback, useMemo, useSyncExternalStore } from "react";
import { createLocalStore } from "@/lib/local-store";
import { STORE_KEY, emptyBook, parseBook, type Book } from "./book";
import type { LedgerCore } from "./common";

// The book lives in the browser's own storage. Nothing is sent anywhere unless the user taps "Tải Excel".

export const bookStore = createLocalStore(STORE_KEY);
/** When the user last downloaded a backup (a number of milliseconds), to remind them now and then. */
export const backupStore = createLocalStore("sotay_so_thu_chi_backup_v1");

const subscribeNothing = () => () => {};

/** false while the page is built on the server and during the first paint, true once the browser has read its own storage. */
export function useIsClient(): boolean {
  return useSyncExternalStore(subscribeNothing, () => true, () => false);
}

export function useBook(core: LedgerCore): { book: Book; hasData: boolean; ready: boolean; save: (next: Book) => void } {
  const raw = bookStore.useValue();
  const ready = useIsClient();
  const parsed = useMemo(() => parseBook(raw, core), [raw, core]);
  const book = useMemo(() => parsed ?? emptyBook(core, new Date().getFullYear()), [parsed, core]);
  const save = useCallback((next: Book) => bookStore.write(JSON.stringify(next)), []);
  return { book, hasData: parsed !== null && parsed.entries.length > 0, ready, save };
}

/** True when the book has real use and the user has not saved a backup for two weeks. */
export function backupOverdue(lastBackup: number, entryCount: number, now: number = Date.now()): boolean {
  return entryCount >= 10 && now - lastBackup > 14 * 24 * 3600 * 1000;
}
