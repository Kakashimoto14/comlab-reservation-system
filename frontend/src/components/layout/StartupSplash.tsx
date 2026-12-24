export const StartupSplash = () => (
  <div
    className="comport-startup-shell"
    role="status"
    aria-live="polite"
    aria-label="Loading ComPort"
  >
    <img src="/comport-logo.png" alt="" />
    <div className="comport-startup-track" aria-hidden="true">
      <span />
    </div>
  </div>
);
