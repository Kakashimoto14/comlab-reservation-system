const STORAGE_KEY = "comport.hasSession";

/**
 * Remembers only that someone signed in on this browser, never who. It decides
 * whether to wait for the session check before showing a public page; access is
 * still decided by the API.
 */
export const readSessionHint = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

export const writeSessionHint = (hasSession: boolean) => {
  try {
    if (hasSession) {
      localStorage.setItem(STORAGE_KEY, "1");
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage can be blocked. The only cost is a brief loading screen.
  }
};
