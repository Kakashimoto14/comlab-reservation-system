import {
  buildDemoSeats,
  DEMO_OFFLINE_PC,
  findDemoConflict,
  initialDemoBookings,
  isWithinDemoHours
} from "./roomDemo";

describe("roomDemo", () => {
  const bookings = initialDemoBookings();

  it("blocks the same PC at an overlapping time, and allows it back to back", () => {
    expect(findDemoConflict(bookings, { pc: 3, startTime: "09:00", endTime: "11:00" })?.id).toBe(1);
    expect(findDemoConflict(bookings, { pc: 3, startTime: "10:00", endTime: "11:00" })).toBeNull();
  });

  it("blocks a whole-room request when any PC is booked, and every PC when the room is", () => {
    expect(
      findDemoConflict(bookings, { pc: null, startTime: "08:00", endTime: "09:00" })
    ).not.toBeNull();
    expect(findDemoConflict(bookings, { pc: 30, startTime: "14:00", endTime: "16:00" })?.id).toBe(7);
    expect(
      findDemoConflict(bookings, { pc: null, startTime: "15:00", endTime: "17:00" })
    ).toBeNull();
  });

  it("holds time for pending requests and frees it once they are rejected", () => {
    const request = { pc: 14, startTime: "10:00", endTime: "11:00" };
    expect(findDemoConflict(bookings, request)?.status).toBe("PENDING");

    const reviewed = bookings.map((item) =>
      item.pc === 14 ? { ...item, status: "REJECTED" as const } : item
    );
    expect(findDemoConflict(reviewed, request)).toBeNull();
  });

  it("keeps bookings inside the published hours", () => {
    expect(isWithinDemoHours({ pc: 1, startTime: "15:00", endTime: "17:00" })).toBe(true);
    expect(isWithinDemoHours({ pc: 1, startTime: "16:00", endTime: "18:00" })).toBe(false);
  });

  it("marks the PC under maintenance as offline at every hour", () => {
    const seats = buildDemoSeats(bookings, "16:00", "17:00");
    expect(seats.find((seat) => seat.id === DEMO_OFFLINE_PC)?.state).toBe("offline");
    expect(seats.filter((seat) => seat.state === "free")).toHaveLength(29);
  });
});
