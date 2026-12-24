import clsx from "clsx";
import type { TextareaHTMLAttributes } from "react";

export const Textarea = ({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea
    className={clsx(
      "min-h-24 min-w-0 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 sm:text-sm",
      props["aria-invalid"] ? "border-danger bg-red-50/40 focus:border-danger" : undefined,
      className
    )}
    {...props}
  />
);
