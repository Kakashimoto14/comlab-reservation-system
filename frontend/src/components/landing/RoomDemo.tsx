import clsx from "clsx";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { formatClockTime, formatTimeRange } from "../../utils/format";
import {
  addHours,
  buildDemoSeats,
  DEMO_CLOSE,
  DEMO_OPEN,
  findDemoConflict,
  initialDemoBookings,
  isWithinDemoHours,
  pcLabel,
  type DemoStatus
} from "../../utils/roomDemo";
import { buildTimeOptions } from "../../utils/schedule";
import { SeatMap } from "../ui/SeatMap";

type View = "student" | "staff";

const HOURS = buildTimeOptions(DEMO_OPEN, DEMO_CLOSE, 60).slice(0, -1);
const DURATIONS = [1, 2, 3];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22c7f2]";

const statusText: Record<DemoStatus, { label: string; className: string }> = {
  PENDING: { label: "Waiting for approval", className: "text-[#ffc566]" },
  APPROVED: { label: "Approved", className: "text-[#4fe0ab]" },
  REJECTED: { label: "Rejected", className: "text-[#ff8f9c]" }
};

export const RoomDemo = () => {
  const [bookings, setBookings] = useState(initialDemoBookings);
  const [view, setView] = useState<View>("student");
  const [startTime, setStartTime] = useState("09:00");
  const [hours, setHours] = useState(1);
  const [wholeRoom, setWholeRoom] = useState(false);
  const [selectedPc, setSelectedPc] = useState<number | null>(null);
  const tabRefs = useRef<Record<View, HTMLButtonElement | null>>({ student: null, staff: null });

  const endTime = addHours(startTime, hours);
  const seats = useMemo(
    () => buildDemoSeats(bookings, startTime, endTime),
    [bookings, endTime, startTime]
  );
  const freeCount = seats.filter((seat) => seat.state === "free").length;
  const pcIsFree = seats.some((seat) => seat.id === selectedPc && seat.state === "free");
  const activePc = wholeRoom ? null : pcIsFree ? selectedPc : undefined;
  const conflict = wholeRoom
    ? findDemoConflict(bookings, { pc: null, startTime, endTime })
    : null;
  const canRequest = activePc !== undefined && !conflict;

  const pending = bookings.filter((item) => item.status === "PENDING");
  const mine = bookings.filter((item) => item.isVisitor);
  const latest = mine[mine.length - 1];

  const selectStart = (time: string) => {
    setStartTime(time);

    if (!isWithinDemoHours({ pc: null, startTime: time, endTime: addHours(time, hours) })) {
      setHours(1);
    }
  };

  const sendRequest = () => {
    if (activePc === undefined || conflict) {
      return;
    }

    setBookings((current) => {
      const id = current.length + 1;

      return [
        ...current,
        {
          id,
          code: `RSV-SAMPLE-${String(id).padStart(2, "0")}`,
          who: "You",
          isVisitor: true,
          pc: activePc,
          startTime,
          endTime,
          status: "PENDING"
        }
      ];
    });
    setSelectedPc(null);
    setWholeRoom(false);
  };

  const review = (id: number, status: DemoStatus) =>
    setBookings((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item))
    );

  const reset = () => {
    setBookings(initialDemoBookings());
    setSelectedPc(null);
    setWholeRoom(false);
    setStartTime("09:00");
    setHours(1);
    setView("student");
  };

  const switchView = (next: View) => {
    setView(next);
    tabRefs.current[next]?.focus();
  };

  const summary = wholeRoom
    ? conflict
      ? `The room already has a booking from ${formatTimeRange(conflict.startTime, conflict.endTime)}. Pick another time.`
      : `Whole room, ${formatTimeRange(startTime, endTime)}`
    : activePc !== undefined
      ? `${pcLabel(activePc)}, ${formatTimeRange(startTime, endTime)}`
      : freeCount
        ? `${freeCount} PCs free, ${formatTimeRange(startTime, endTime)}. Pick one.`
        : `No PC is free, ${formatTimeRange(startTime, endTime)}. Pick another time.`;

  return (
    <section
      aria-label="Try a booking"
      className="flex flex-col rounded-2xl border border-[#24314f] bg-[#0b1222]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#24314f] pl-2 pr-3">
        <div role="tablist" aria-label="View the demo as" className="flex">
          {(["student", "staff"] as const).map((item) => (
            <button
              key={item}
              ref={(element) => {
                tabRefs.current[item] = element;
              }}
              id={`demo-tab-${item}`}
              type="button"
              role="tab"
              aria-selected={view === item}
              aria-controls="demo-panel"
              tabIndex={view === item ? 0 : -1}
              className={clsx(
                "-mb-px flex min-h-[3.25rem] items-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors sm:px-4",
                "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#22c7f2]",
                view === item
                  ? "border-[#22c7f2] text-white"
                  : "border-transparent text-[#9fb0d3] hover:text-white"
              )}
              onClick={() => setView(item)}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                  event.preventDefault();
                  switchView(item === "student" ? "staff" : "student");
                }
              }}
            >
              {item === "student" ? "Student" : "Lab staff"}
              {item === "staff" && pending.length ? (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#f5b13d] px-1.5 text-xs font-bold tabular-nums text-[#2a1b00]">
                  {pending.length}
                  <span className="sr-only"> waiting</span>
                </span>
              ) : null}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={clsx(
            "inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-[#9fb0d3] transition-colors hover:text-white",
            focusRing
          )}
          onClick={reset}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </div>

      <div
        id="demo-panel"
        role="tabpanel"
        aria-labelledby={`demo-tab-${view}`}
        className="flex min-h-[33rem] flex-1 flex-col p-4 sm:p-5"
      >
        {view === "student" ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <fieldset className="min-w-0 basis-full sm:flex-1 sm:basis-0">
                <legend className="text-sm text-[#9fb0d3]">Start</legend>
                <div className="mt-2 grid grid-cols-9 overflow-hidden rounded-lg border border-[#2f3f63]">
                  {HOURS.map((time, index) => {
                    const first = HOURS.indexOf(startTime);
                    const inRange = index >= first && index < first + hours;
                    const clock = formatClockTime(time);

                    return (
                      <button
                        key={time}
                        type="button"
                        aria-label={clock}
                        aria-pressed={time === startTime}
                        className={clsx(
                          "h-11 min-w-0 text-sm font-semibold tabular-nums transition-colors",
                          "focus-visible:relative focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white",
                          index > 0 && "border-l border-[#2f3f63]",
                          inRange
                            ? "bg-[#1a4be8] text-white"
                            : "text-[#c9d6f2] hover:bg-[#172340]"
                        )}
                        onClick={() => selectStart(time)}
                      >
                        {clock.split(":")[0]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm text-[#9fb0d3]">Hours</legend>
                <div className="mt-2 grid grid-cols-3 overflow-hidden rounded-lg border border-[#2f3f63]">
                  {DURATIONS.map((duration, index) => (
                    <button
                      key={duration}
                      type="button"
                      aria-label={`${duration} ${duration === 1 ? "hour" : "hours"}`}
                      aria-pressed={hours === duration}
                      disabled={
                        !isWithinDemoHours({
                          pc: null,
                          startTime,
                          endTime: addHours(startTime, duration)
                        })
                      }
                      className={clsx(
                        "h-11 w-11 text-sm font-semibold tabular-nums transition-colors disabled:cursor-not-allowed disabled:text-[#4b5a7d]",
                        "focus-visible:relative focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white",
                        index > 0 && "border-l border-[#2f3f63]",
                        hours === duration
                          ? "bg-[#1a4be8] text-white"
                          : "text-[#c9d6f2] enabled:hover:bg-[#172340]"
                      )}
                      onClick={() => setHours(duration)}
                    >
                      {duration}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="mt-5">
              <SeatMap
                tone="dark"
                label={`PCs from ${formatTimeRange(startTime, endTime)}`}
                seats={seats}
                selectedId={wholeRoom ? null : selectedPc}
                allSelected={wholeRoom && !conflict}
                onSelect={(seat) => {
                  setWholeRoom(false);
                  setSelectedPc(seat.id === selectedPc ? null : seat.id);
                }}
              />
            </div>

            <label className="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-3 text-sm text-[#c9d6f2]">
              <input
                type="checkbox"
                checked={wholeRoom}
                className={clsx("h-5 w-5 accent-[#22c7f2]", focusRing)}
                onChange={(event) => setWholeRoom(event.target.checked)}
              />
              Book the whole room instead
            </label>

            <div className="mt-auto border-t border-[#24314f] pt-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p
                  aria-live="polite"
                  className={clsx(
                    "min-h-10 text-sm leading-5 sm:flex sm:items-center",
                    conflict ? "text-[#ff8f9c]" : canRequest ? "font-semibold text-white" : "text-[#9fb0d3]"
                  )}
                >
                  {summary}
                </p>
                <button
                  type="button"
                  disabled={!canRequest}
                  className={clsx(
                    "min-h-11 shrink-0 rounded-lg bg-[#22c7f2] px-5 text-sm font-bold text-[#04202b] transition-colors hover:bg-[#5bd8f8] disabled:cursor-not-allowed disabled:bg-[#1b2740] disabled:text-[#7f90b5]",
                    focusRing
                  )}
                  onClick={sendRequest}
                >
                  Send request
                </button>
              </div>

              {latest ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
                  <p aria-live="polite" className="text-[#c9d6f2]">
                    {pcLabel(latest.pc)}, {formatTimeRange(latest.startTime, latest.endTime)}:{" "}
                    <span className={clsx("font-semibold", statusText[latest.status].className)}>
                      {statusText[latest.status].label}
                    </span>
                  </p>
                  {latest.status === "PENDING" ? (
                    <button
                      type="button"
                      className={clsx(
                        "inline-flex min-h-11 items-center gap-1.5 rounded font-semibold text-[#22c7f2] hover:text-[#8be6fb]",
                        focusRing
                      )}
                      onClick={() => switchView("staff")}
                    >
                      Review it as lab staff
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <h2 className="text-lg font-bold text-white">
              {pending.length
                ? `${pending.length} ${pending.length === 1 ? "request" : "requests"} waiting`
                : "Nothing waiting"}
            </h2>
            {pending.length ? (
              <ul className="mt-3 divide-y divide-[#24314f] border-y border-[#24314f]">
                {pending.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="text-sm">
                      <p className="font-semibold text-white">
                        {pcLabel(item.pc)}, {formatTimeRange(item.startTime, item.endTime)}
                      </p>
                      <p className="mt-0.5 text-[#9fb0d3]">
                        {item.who}, {item.code}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className={clsx(
                          "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#34d399] px-4 text-sm font-bold text-[#04241a] transition-colors hover:bg-[#6ee7b7]",
                          focusRing
                        )}
                        onClick={() => review(item.id, "APPROVED")}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Approve
                      </button>
                      <button
                        type="button"
                        className={clsx(
                          "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[#3a4b72] px-4 text-sm font-semibold text-[#c9d6f2] transition-colors hover:border-[#ff8f9c] hover:text-white",
                          focusRing
                        )}
                        onClick={() => review(item.id, "REJECTED")}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        Reject
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#9fb0d3]">
                Every request has an answer. Send another one as a student, or check the seat map to
                see what changed.
              </p>
            )}

            <div className="mt-auto pt-5">
              <button
                type="button"
                className={clsx(
                  "inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold text-[#22c7f2] hover:text-[#8be6fb]",
                  focusRing
                )}
                onClick={() => switchView("student")}
              >
                Back to the seat map
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
      <p className="border-t border-[#24314f] px-4 py-3 text-sm text-[#9fb0d3] sm:px-5">
        Sample room with sample bookings. Nothing you do here is saved.
      </p>
    </section>
  );
};
