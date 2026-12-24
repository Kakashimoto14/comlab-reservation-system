import { useEffect, useState } from "react";

const MAX_SPLASH_DURATION_MS = 6500;

/**
 * Covers the app only while the session check is running. Pages that do not
 * need a session pass `skip`, so visitors never wait on the API to see them.
 */
export const useStartupSplash = (isReady: boolean, skip = false) => {
  const [safetyElapsed, setSafetyElapsed] = useState(false);

  useEffect(() => {
    const safetyTimer = window.setTimeout(() => setSafetyElapsed(true), MAX_SPLASH_DURATION_MS);

    return () => window.clearTimeout(safetyTimer);
  }, []);

  const showSplash = !skip && !safetyElapsed && !isReady;

  useEffect(() => {
    document.body.dataset.comportStartup = showSplash ? "loading" : "ready";

    if (!showSplash) {
      document.getElementById("app-startup-shell")?.remove();
    }
  }, [showSplash]);

  return { showSplash };
};
