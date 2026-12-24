import type { LucideIcon } from "lucide-react";

import { Card } from "./Card";

export const StatCard = ({
  title,
  value,
  helper,
  icon: Icon
}: {
  title: string;
  value: number;
  helper: string;
  icon: LucideIcon;
}) => (
  <Card className="!p-4 sm:!p-5">
    <div className="flex items-start justify-between gap-2">
      <p className="text-sm font-medium leading-5 text-slate-600">{title}</p>
      <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
    </div>
    <p className="mt-3 font-display text-3xl font-bold leading-none tabular-nums text-slate-900">
      {value}
    </p>
    <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm">{helper}</p>
  </Card>
);
