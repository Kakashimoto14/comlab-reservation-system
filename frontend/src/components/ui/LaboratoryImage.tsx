import clsx from "clsx";
import { useState } from "react";

/** Falls back to the room code when a laboratory has no photo or the link is broken. */
export const LaboratoryImage = ({
  src,
  roomCode,
  className
}: {
  src?: string | null;
  roomCode: string;
  className?: string;
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src && src !== failedSrc) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        className={clsx("w-full bg-slate-200 object-cover", className)}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={clsx("w-full overflow-hidden bg-ink-900 p-5 text-white", className)}
    >
      <p className="font-display text-3xl font-bold tracking-tight text-white/85">{roomCode}</p>
    </div>
  );
};
