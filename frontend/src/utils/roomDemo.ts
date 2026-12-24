import type { Seat } from "../components/ui/SeatMap";
import { formatTimeRange } from "./format";
import { toMinutes, toTimeString } from "./schedule";

/**
 * In-browser model behind the landing page demo. It follows the same conflict
 * rules as ReservationService in the API, using sample data only.
 */
export const DEMO_OPEN = "08:00";
export const DEMO_CLOSE = "17:00";
export const DEMO_PC_COUNT = 30;
export const DEMO_OFFLINE_PC = 24;

export type DemoStatus = "PENDING" | "APPROVED" | "REJECTED";

export type DemoBooking = {
  id: number;
  code: string;
  who: string;
  isVisitor: boolean;
  /** null books the whole room. */
  pc: number | null;
  startTime: string;
  endTime: string;
  status: DemoStatus;
};

export type DemoRequest = Pick<DemoBooking, "pc" | "startTime" | "endTime">;

const booking = (
  id: number,
  who: string,
  pc: number | null,
  startTime: string,
  endTime: string,
  status: DemoStatus = "APPROVED"
): DemoBooking => ({
  id,
  code: `RSV-SAMPLE-${String(id).padStart(2, "0")}`,
  who,
  isVisitor: false,
  pc,
  startTime,
  endTime,
  status
});

export const initialDemoBookings = (): DemoBooking[] => [
  booking(1, "Sample student A", 3, "08:00", "10:00"),
  booking(2, "Sample student B", 4, "08:00", "11:00"),
  booking(3, "Sample student C", 10, "09:00", "12:00"),
  booking(4, "Sample student D", 11, "09:00", "11:00"),
  booking(5, "Sample student E", 17, "10:00", "12:00"),
  booking(6, "Sample student F", 20, "09:00", "10:00"),
  booking(7, "Sample class", null, "13:00", "15:00"),
  booking(8, "Sample student G", 14, "10:00", "11:00", "PENDING")
];

export const pcLabel = (pc: number | null) =>
  pc === null ? "Whole room" : `PC-${String(pc).padStart(2, "0")}`;

const holdsTime = (item: DemoBooking) => item.status !== "REJECTED";

const overlaps = (left: DemoRequest, right: DemoRequest) =>
  toMinutes(left.startTime) < toMinutes(right.endTime) &&
  toMinutes(left.endTime) > toMinutes(right.startTime);

export const findDemoConflict = (bookings: DemoBooking[], request: DemoRequest) =>
  bookings.find(
    (item) =>
      holdsTime(item) &&
      overlaps(item, request) &&
      (request.pc === null || item.pc === null || item.pc === request.pc)
  ) ?? null;

export const isWithinDemoHours = ({ startTime, endTime }: DemoRequest) =>
  toMinutes(startTime) >= toMinutes(DEMO_OPEN) &&
  toMinutes(endTime) <= toMinutes(DEMO_CLOSE) &&
  toMinutes(startTime) < toMinutes(endTime);

export const addHours = (time: string, hours: number) => toTimeString(toMinutes(time) + hours * 60);

export const buildDemoSeats = (
  bookings: DemoBooking[],
  startTime: string,
  endTime: string
): Seat[] =>
  Array.from({ length: DEMO_PC_COUNT }, (_, index) => {
    const pc = index + 1;
    const label = pcLabel(pc);

    if (pc === DEMO_OFFLINE_PC) {
      return { id: pc, label, state: "offline", note: "Under maintenance" };
    }

    const conflict = findDemoConflict(bookings, { pc, startTime, endTime });

    if (!conflict) {
      return { id: pc, label, state: "free" };
    }

    const range = formatTimeRange(conflict.startTime, conflict.endTime);

    if (conflict.isVisitor) {
      return conflict.status === "APPROVED"
        ? { id: pc, label, state: "approved", note: `Your booking, ${range}` }
        : { id: pc, label, state: "pending", note: `Your request, ${range}` };
    }

    return {
      id: pc,
      label,
      state: "taken",
      note: conflict.pc === null ? `Whole room booked ${range}` : `Taken ${range}`
    };
  });
