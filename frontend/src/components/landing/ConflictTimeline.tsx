import clsx from "clsx";

import { formatClockTime, formatTimeRange } from "../../utils/format";
import { toMinutes } from "../../utils/schedule";

const OPEN = "08:00";
const CLOSE = "17:00";
const AXIS = ["08:00", "11:00", "14:00", "17:00"];

const position = (time: string) =>
  ((toMinutes(time) - toMinutes(OPEN)) / (toMinutes(CLOSE) - toMinutes(OPEN))) * 100;

const rules = [
  {
    title: "Two people, one PC",
    detail: "A PC that is booked, or waiting for approval, can't be requested for the same time.",
    booked: { label: "PC-07", startTime: "09:00", endTime: "12:00" },
    refused: { label: "PC-07", startTime: "11:00", endTime: "13:00" }
  },
  {
    title: "A class over a seat, or a seat over a class",
    detail: "A whole-room booking needs every PC clear, and once it is in, it holds every PC.",
    booked: { label: "Whole room", startTime: "13:00", endTime: "16:00" },
    refused: { label: "PC-12", startTime: "14:00", endTime: "15:00" }
  },
  {
    title: "Outside published hours",
    detail: "Staff publish when a room is open. A request has to fit inside that schedule.",
    booked: { label: "Open", startTime: "08:00", endTime: "14:00" },
    refused: { label: "Whole room", startTime: "13:00", endTime: "16:00" }
  }
];

const Bar = ({
  label,
  startTime,
  endTime,
  refused = false
}: {
  label: string;
  startTime: string;
  endTime: string;
  refused?: boolean;
}) => (
  <div className="relative h-9 text-xs font-semibold">
    {refused ? (
      <span
        className="absolute inset-y-0 flex items-center whitespace-nowrap pr-2.5 text-[#ffb3bc]"
        style={{ right: `${100 - position(startTime)}%` }}
      >
        {label}, refused
      </span>
    ) : null}
    <div
      className={clsx(
        "absolute inset-y-0 flex items-center whitespace-nowrap rounded-md px-2.5",
        refused ? "border border-dashed border-[#ff8f9c]" : "bg-[#24407f] text-[#dbe6ff]"
      )}
      style={{
        left: `${position(startTime)}%`,
        width: `${position(endTime) - position(startTime)}%`
      }}
    >
      {refused ? null : label}
    </div>
  </div>
);

export const ConflictTimeline = () => (
  <div className="border-t border-[#24314f]">
    {rules.map((rule) => (
      <div
        key={rule.title}
        className="grid gap-5 border-b border-[#24314f] py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:py-8"
      >
        <div>
          <h3 className="font-display text-lg font-bold text-white">{rule.title}</h3>
          <p className="mt-2 max-w-md text-[0.9375rem] leading-6 text-[#a9b8d8]">{rule.detail}</p>
        </div>
        <div
          role="img"
          aria-label={`${rule.booked.label} ${formatTimeRange(rule.booked.startTime, rule.booked.endTime)}. Refused: ${rule.refused.label} ${formatTimeRange(rule.refused.startTime, rule.refused.endTime)}.`}
        >
          <div className="grid gap-1.5">
            <Bar {...rule.booked} />
            <Bar {...rule.refused} refused />
          </div>
          <div className="relative mt-2 h-5 text-xs tabular-nums text-[#8698bf]">
            {AXIS.map((time, index) => (
              <span
                key={time}
                className={clsx(
                  "absolute whitespace-nowrap",
                  index > 0 && (index === AXIS.length - 1 ? "-translate-x-full" : "-translate-x-1/2")
                )}
                style={{ left: `${position(time)}%` }}
              >
                {formatClockTime(time)}
              </span>
            ))}
          </div>
        </div>
      </div>
    ))}
  </div>
);
