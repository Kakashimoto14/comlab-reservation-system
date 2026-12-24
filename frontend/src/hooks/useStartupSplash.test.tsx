import { act, renderHook } from "@testing-library/react";

import { useStartupSplash } from "./useStartupSplash";

describe("useStartupSplash", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.dataset.comportStartup = "loading";
    document.body.innerHTML = '<div id="app-startup-shell"></div>';
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("shows the splash until the session check finishes, with no added delay", () => {
    const { result, rerender } = renderHook(({ isReady }) => useStartupSplash(isReady), {
      initialProps: { isReady: false }
    });

    expect(result.current.showSplash).toBe(true);
    expect(document.body.dataset.comportStartup).toBe("loading");

    rerender({ isReady: true });

    expect(result.current.showSplash).toBe(false);
    expect(document.body.dataset.comportStartup).toBe("ready");
    expect(document.getElementById("app-startup-shell")).toBeNull();
  });

  it("never covers pages that do not need a session", () => {
    const { result } = renderHook(() => useStartupSplash(false, true));

    expect(result.current.showSplash).toBe(false);
    expect(document.body.dataset.comportStartup).toBe("ready");
  });

  it("hides the splash after the safety timeout even if readiness never arrives", () => {
    const { result } = renderHook(() => useStartupSplash(false));

    act(() => {
      vi.advanceTimersByTime(6500);
    });

    expect(result.current.showSplash).toBe(false);
    expect(document.body.dataset.comportStartup).toBe("ready");
  });
});
