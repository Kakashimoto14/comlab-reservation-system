import clsx from "clsx";

import type {
  LaboratoryStatus,
  PCStatus,
  ReservationStatus,
  ScheduleStatus,
  UserStatus
} from "../../types/api";

type Status =
  | ReservationStatus
  | LaboratoryStatus
  | ScheduleStatus
  | UserStatus
  | PCStatus
  | "HOLIDAY"
  | "FULLY_BOOKED"
  | "PCS_FULL"
  | "OPEN";

const statusStyles: Record<Status, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  APPROVED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-rose-100 text-rose-800",
  CANCELLED: "bg-slate-200 text-slate-700",
  COMPLETED: "bg-brand-100 text-brand-800",
  AVAILABLE: "bg-emerald-100 text-emerald-800",
  UNAVAILABLE: "bg-slate-200 text-slate-700",
  MAINTENANCE: "bg-orange-100 text-orange-700",
  BLOCKED: "bg-orange-100 text-orange-700",
  CLOSED: "bg-slate-200 text-slate-700",
  ACTIVE: "bg-emerald-100 text-emerald-800",
  DEACTIVATED: "bg-rose-100 text-rose-800",
  OCCUPIED: "bg-amber-100 text-amber-800",
  HOLIDAY: "bg-sky-100 text-sky-800",
  FULLY_BOOKED: "bg-rose-100 text-rose-800",
  PCS_FULL: "bg-amber-100 text-amber-800",
  OPEN: "bg-emerald-100 text-emerald-800"
};

export const StatusBadge = ({ status }: { status: Status }) => (
  <span
    className={clsx(
      "inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold lowercase leading-5 first-letter:uppercase",
      statusStyles[status]
    )}
  >
    {status.replace("_", " ")}
  </span>
);
