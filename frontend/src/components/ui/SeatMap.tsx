import clsx from "clsx";

export type SeatState = "free" | "taken" | "pending" | "approved" | "offline";

export type Seat = {
  id: number;
  label: string;
  state: SeatState;
  /** Spoken and shown on hover when the seat cannot be picked. */
  note?: string;
};

type SeatMapProps = {
  seats: Seat[];
  selectedId?: number | null;
  onSelect?: (seat: Seat) => void;
  tone?: "light" | "dark";
  /** Highlights every seat, used when the whole room is being booked. */
  allSelected?: boolean;
  disabled?: boolean;
  label: string;
};

const shortLabel = (label: string) => label.replace(/^PC-?/i, "");

const stateText: Record<SeatState, string> = {
  free: "free",
  taken: "taken",
  pending: "waiting for approval",
  approved: "approved",
  offline: "not available"
};

const tones = {
  dark: {
    free: "border-[#3a4b72] bg-[#111b32] text-[#c9d6f2] hover:border-[#22c7f2] hover:text-white",
    taken: "border-transparent bg-[#0e1628] text-[#56658a] line-through",
    offline: "border-dashed border-[#2a3757] bg-transparent text-[#56658a]",
    pending: "border-[#f5b13d] bg-[#f5b13d]/15 text-[#ffd48a]",
    approved: "border-[#34d399] bg-[#34d399] text-[#04241a]",
    selected: "border-[#22c7f2] bg-[#22c7f2] text-[#04202b]"
  },
  light: {
    free: "border-slate-300 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-700",
    taken: "border-transparent bg-slate-200/70 text-slate-500 line-through",
    offline: "border-dashed border-slate-300 bg-transparent text-slate-500",
    pending: "border-amber-400 bg-amber-50 text-amber-800",
    approved: "border-emerald-500 bg-emerald-500 text-white",
    selected: "border-brand-600 bg-brand-600 text-white"
  }
};

export const SeatMap = ({
  seats,
  selectedId,
  onSelect,
  tone = "light",
  allSelected = false,
  disabled = false,
  label
}: SeatMapProps) => (
  <div
    role="group"
    aria-label={label}
    className="grid grid-cols-[repeat(3,minmax(0,1fr))_minmax(0.75rem,0.5fr)_repeat(3,minmax(0,1fr))] gap-1.5 sm:gap-2"
  >
    {seats.map((seat, index) => {
      const isSelected = seat.id === selectedId || (allSelected && seat.state === "free");
      const canSelect = seat.state === "free" && !disabled;
      const column = (index % 6) + (index % 6 > 2 ? 2 : 1);

      return (
        <button
          key={seat.id}
          type="button"
          style={{ gridColumn: column }}
          aria-pressed={isSelected}
          aria-disabled={!canSelect}
          aria-label={`${seat.label}, ${seat.note ?? stateText[seat.state]}`}
          title={seat.note}
          className={clsx(
            "h-11 rounded-md border text-sm font-semibold tabular-nums transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
            tone === "dark" ? "focus-visible:outline-[#22c7f2]" : "focus-visible:outline-brand-500",
            isSelected ? tones[tone].selected : tones[tone][seat.state],
            !canSelect && "cursor-default"
          )}
          onClick={() => {
            if (canSelect) {
              onSelect?.(seat);
            }
          }}
        >
          {shortLabel(seat.label)}
        </button>
      );
    })}
  </div>
);
