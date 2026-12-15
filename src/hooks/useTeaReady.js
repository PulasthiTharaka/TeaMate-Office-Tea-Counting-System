import { useCallback, useEffect, useRef, useState } from "react";
import { READY_BANNER_MS } from "../lib/constants.js";
import { READY_SEEN_KEY, loadJSON, saveJSON } from "../lib/storage.js";
import { playChime } from "../lib/chime.js";

/**
 * Turns the session's `readyAt` flag into a banner + chime.
 * - The chime plays once per broadcast, and only for broadcasts made while
 *   this page was open (not for an old one found when the page loads).
 * - The banner shows for READY_BANNER_MS after the broadcast unless dismissed.
 */
export function useTeaReady(meta, now) {
  const readyAt = Number(meta?.readyAt) || 0;
  const [dismissedAt, setDismissedAt] = useState(() => Number(loadJSON(READY_SEEN_KEY, 0)) || 0);
  const openedAt = useRef(Date.now());
  const chimedFor = useRef(0);

  useEffect(() => {
    if (!readyAt || readyAt === chimedFor.current) return;
    chimedFor.current = readyAt;
    // Small grace window covers clock drift between the kitchen device and this one.
    if (readyAt >= openedAt.current - 30_000) playChime();
  }, [readyAt]);

  const visible = readyAt > 0 && readyAt > dismissedAt && now - readyAt < READY_BANNER_MS;

  const dismiss = useCallback(() => {
    setDismissedAt(readyAt);
    saveJSON(READY_SEEN_KEY, readyAt);
  }, [readyAt]);

  return { readyAt, visible, dismiss };
}
