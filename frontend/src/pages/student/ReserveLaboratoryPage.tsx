import clsx from "clsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import type { AxiosError } from "axios";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { isSameDay } from "date-fns";
import { z } from "zod";

import { laboratoryApi, reservationApi } from "../../api/services";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { FormField } from "../../components/ui/FormField";
import { LaboratoryImage } from "../../components/ui/LaboratoryImage";
import { PageHeader } from "../../components/ui/PageHeader";
import { SeatMap, type Seat } from "../../components/ui/SeatMap";
import { Select } from "../../components/ui/Select";
import { Textarea } from "../../components/ui/Textarea";
import { WeeklyScheduleGrid } from "../../components/ui/WeeklyScheduleGrid";
import { formatClockTime, formatDate, formatTimeRange } from "../../utils/format";
import {
  buildFreeWindows,
  buildTimeOptions,
  groupReservationsByScheduleId,
  toMinutes
} from "../../utils/schedule";

const reservationSchema = z.object({
  purpose: z.string().min(10, "Please provide a clear reservation purpose."),
  reservationType: z.enum(["LAB", "PC"]),
  selectedScheduleId: z.string().min(1, "Choose an available schedule."),
  startTime: z.string().min(1, "Choose a start time."),
  endTime: z.string().min(1, "Choose an end time."),
  pcId: z.string().optional()
});

type ReservationFormValues = z.infer<typeof reservationSchema>;

const overlaps = (
  leftStart: string,
  leftEnd: string,
  rightStart: string,
  rightEnd: string
) => toMinutes(leftStart) < toMinutes(rightEnd) && toMinutes(leftEnd) > toMinutes(rightStart);

export const ReserveLaboratoryPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["laboratory", id],
    queryFn: () => laboratoryApi.getById(Number(id)),
    enabled: Boolean(id),
    staleTime: 60_000
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      reservationType: "LAB",
      selectedScheduleId: "",
      startTime: "",
      endTime: "",
      pcId: ""
    }
  });

  const allAvailableSchedules = useMemo(
    () =>
      [...(data?.schedules ?? [])]
        .filter((schedule) => schedule.status === "AVAILABLE")
        .sort((a, b) => `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`)),
    [data?.schedules]
  );

  const availableSchedules = useMemo(() => {
    if (!selectedDate) {
      return allAvailableSchedules;
    }

    return allAvailableSchedules.filter((schedule) =>
      isSameDay(new Date(schedule.date), selectedDate)
    );
  }, [allAvailableSchedules, selectedDate]);

  const reservationsByScheduleId = useMemo(
    () => groupReservationsByScheduleId(data?.reservations ?? []),
    [data?.reservations]
  );

  const reservationType = watch("reservationType");
  const selectedScheduleId = watch("selectedScheduleId");
  const startTime = watch("startTime");
  const endTime = watch("endTime");

  const selectedSchedule = useMemo(
    () => allAvailableSchedules.find((schedule) => schedule.id === Number(selectedScheduleId)),
    [allAvailableSchedules, selectedScheduleId]
  );

  const scheduleReservations = useMemo(
    () => (selectedSchedule ? reservationsByScheduleId.get(selectedSchedule.id) ?? [] : []),
    [reservationsByScheduleId, selectedSchedule]
  );

  const wholeLabReservations = useMemo(
    () => scheduleReservations.filter((reservation) => reservation.reservationType === "LAB"),
    [scheduleReservations]
  );

  const freeWindows = useMemo(
    () =>
      selectedSchedule
        ? buildFreeWindows(
            selectedSchedule,
            reservationType === "LAB" ? scheduleReservations : wholeLabReservations
          )
        : [],
    [reservationType, scheduleReservations, selectedSchedule, wholeLabReservations]
  );

  const startTimeOptions = useMemo(
    () =>
      freeWindows.flatMap((window) =>
        buildTimeOptions(window.startTime, window.endTime).slice(0, -1)
      ),
    [freeWindows]
  );

  const endTimeOptions = useMemo(() => {
    if (!startTime) {
      return [];
    }

    const containingWindow = freeWindows.find(
      (window) => startTime >= window.startTime && startTime < window.endTime
    );

    if (!containingWindow) {
      return [];
    }

    return buildTimeOptions(containingWindow.startTime, containingWindow.endTime).filter(
      (time) => time > startTime
    );
  }, [freeWindows, startTime]);

  const pcId = watch("pcId");

  const seats = useMemo<Seat[]>(() => {
    if (!selectedSchedule || reservationType !== "PC" || !startTime || !endTime) {
      return [];
    }

    return (data?.pcs ?? []).map((pc) => {
      if (pc.status !== "AVAILABLE") {
        return {
          id: pc.id,
          label: pc.pcNumber,
          state: "offline",
          note: pc.status === "MAINTENANCE" ? "Under maintenance" : "In use"
        };
      }

      const blockingReservation = scheduleReservations.find(
        (reservation) =>
          overlaps(reservation.startTime, reservation.endTime, startTime, endTime) &&
          (reservation.reservationType === "LAB" || reservation.pcId === pc.id)
      );

      return blockingReservation
        ? {
            id: pc.id,
            label: pc.pcNumber,
            state: "taken",
            note: `Taken ${formatTimeRange(
              blockingReservation.startTime,
              blockingReservation.endTime
            )}`
          }
        : { id: pc.id, label: pc.pcNumber, state: "free" };
    });
  }, [data?.pcs, endTime, reservationType, scheduleReservations, selectedSchedule, startTime]);

  const freeSeatCount = seats.filter((seat) => seat.state === "free").length;
  const selectedSeat = seats.find((seat) => String(seat.id) === pcId);

  useEffect(() => {
    if (
      selectedSchedule &&
      selectedDate &&
      !isSameDay(new Date(selectedSchedule.date), selectedDate)
    ) {
      setValue("selectedScheduleId", "");
    }
  }, [selectedDate, selectedSchedule, setValue]);

  useEffect(() => {
    setValue("startTime", "");
    setValue("endTime", "");
    setValue("pcId", "");
  }, [reservationType, selectedScheduleId, setValue]);

  useEffect(() => {
    if (endTime && !endTimeOptions.includes(endTime)) {
      setValue("endTime", "");
    }
  }, [endTime, endTimeOptions, setValue]);

  useEffect(() => {
    // A new time range can put the chosen PC out of reach.
    if (pcId && selectedSeat?.state !== "free") {
      setValue("pcId", "");
    }
  }, [pcId, selectedSeat?.state, setValue]);

  const createReservationMutation = useMutation({
    mutationFn: (values: ReservationFormValues) =>
      reservationApi.create({
        scheduleId: Number(values.selectedScheduleId),
        laboratoryId: Number(id),
        reservationType: values.reservationType,
        pcId: values.reservationType === "PC" && values.pcId ? Number(values.pcId) : null,
        purpose: values.purpose,
        startTime: values.startTime,
        endTime: values.endTime
      }),
    onSuccess: () => {
      toast.success("Reservation request submitted.");
      navigate("/student/reservations");
    },
    onError: (error: AxiosError<{ message?: string }>) => {
      toast.error(
        error.response?.data?.message ??
          "Unable to submit reservation. Review the selected schedule and time range."
      );
    }
  });

  const onSubmit = async (values: ReservationFormValues) => {
    if (!selectedSchedule) {
      toast.error(
        "Choose one published schedule first, then select your reservation time inside the open slot."
      );
      return;
    }

    if (values.reservationType === "PC" && !values.pcId) {
      toast.error("Select an available PC for a PC reservation.");
      return;
    }

    await createReservationMutation.mutateAsync(values);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Reserve Laboratory"
          description="Loading schedule availability and reservation windows..."
        />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <Card className="h-96 animate-pulse bg-slate-100" />
          <Card className="h-96 animate-pulse bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <EmptyState
        title="Laboratory unavailable"
        description="We could not load this room. Please return to the laboratory list and choose another laboratory."
      />
    );
  }

  const isSubmittingRequest = isSubmitting || createReservationMutation.isPending;
  const missingStep = !selectedSchedule
    ? "Choose a schedule to continue."
    : !startTime || !endTime
      ? "Choose a start and end time to continue."
      : reservationType === "PC" && !selectedSeat
        ? "Choose a PC to continue."
        : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Reserve ${data.roomCode}`}
        description={`${data.name}, ${data.building}. Book one PC or the whole room.`}
      />

      <form
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Card className="space-y-8">
          <fieldset>
            <legend className="text-base font-semibold text-slate-900">
              What do you need?
            </legend>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {(
                [
                  { value: "LAB", label: "Whole laboratory", helper: `${data.capacity} seats` },
                  { value: "PC", label: "One PC", helper: `${data.pcs.length} in the room` }
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className="cursor-pointer rounded-xl border border-slate-300 p-4 transition-colors hover:border-brand-500 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-500"
                >
                  <input
                    type="radio"
                    value={option.value}
                    className="sr-only"
                    {...register("reservationType")}
                  />
                  <span className="block text-sm font-semibold text-slate-900">{option.label}</span>
                  <span className="mt-1 block text-sm text-slate-500">{option.helper}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900">Schedule</h2>
              {selectedDate ? (
                <Button type="button" variant="outline" onClick={() => setSelectedDate(null)}>
                  Show all dates
                </Button>
              ) : null}
            </div>
            {availableSchedules.length ? (
              <div className="mt-2 grid max-h-80 gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                {availableSchedules.map((schedule) => {
                  const entries = reservationsByScheduleId.get(schedule.id) ?? [];
                  const openWindows = buildFreeWindows(
                    schedule,
                    reservationType === "LAB"
                      ? entries
                      : entries.filter((reservation) => reservation.reservationType === "LAB")
                  );
                  const isSelected = selectedSchedule?.id === schedule.id;

                  return (
                    <button
                      key={schedule.id}
                      type="button"
                      aria-pressed={isSelected}
                      disabled={openWindows.length === 0}
                      className={clsx(
                        "rounded-xl border p-4 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:bg-slate-50",
                        isSelected
                          ? "border-brand-600 bg-brand-50"
                          : "border-slate-300 enabled:hover:border-brand-500"
                      )}
                      onClick={() =>
                        setValue("selectedScheduleId", String(schedule.id), {
                          shouldValidate: true
                        })
                      }
                    >
                      <span className="block font-semibold text-slate-900">
                        {formatDate(schedule.date)}
                      </span>
                      <span className="mt-2 block text-slate-500">
                        {openWindows.length ? "Open" : "Fully booked"}
                      </span>
                      {openWindows.map((window) => (
                        <span key={window.startTime} className="block text-slate-700">
                          {formatTimeRange(window.startTime, window.endTime)}
                        </span>
                      ))}
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title={
                  allAvailableSchedules.length
                    ? "No schedules match this date"
                    : "No available schedules"
                }
                description={
                  allAvailableSchedules.length
                    ? "Pick another day from the timetable below, or show all dates."
                    : "Please check again later or ask laboratory staff for assistance."
                }
              />
            )}
            {errors.selectedScheduleId ? (
              <p className="mt-2 text-xs text-danger" role="alert">
                {errors.selectedScheduleId.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start time" error={errors.startTime?.message}>
              <Select {...register("startTime")} disabled={!selectedSchedule}>
                <option value="">Select</option>
                {startTimeOptions.map((time) => (
                  <option key={time} value={time}>
                    {formatClockTime(time)}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="End time" error={errors.endTime?.message}>
              <Select {...register("endTime")} disabled={!startTime}>
                <option value="">Select</option>
                {endTimeOptions.map((time) => (
                  <option key={time} value={time}>
                    {formatClockTime(time)}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          {reservationType === "PC" ? (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">PC</h2>
                {seats.length ? (
                  <p className="text-sm text-slate-500" aria-live="polite">
                    {freeSeatCount
                      ? `${freeSeatCount} of ${seats.length} free at this time`
                      : "No PC is free at this time. Try another time range."}
                  </p>
                ) : null}
              </div>
              {seats.length ? (
                <div className="mt-3 max-w-xl">
                  <SeatMap
                    label="PCs in this laboratory"
                    seats={seats}
                    selectedId={selectedSeat?.id}
                    onSelect={(seat) => setValue("pcId", String(seat.id))}
                  />
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Choose a schedule and time first to see which PCs are free.
                </p>
              )}
            </div>
          ) : null}

          <FormField label="Purpose" error={errors.purpose?.message}>
            <Textarea
              placeholder="Example: Database laboratory activity for BSIT 2A students."
              {...register("purpose")}
            />
          </FormField>
        </Card>

        <Card className="overflow-hidden !p-0 xl:sticky xl:top-0">
          <LaboratoryImage
            src={data.imageUrl}
            roomCode={data.roomCode}
            className="hidden h-32 xl:block"
          />
          <div className="p-5">
            <h2 className="text-base font-semibold text-slate-900">Your request</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Laboratory", data.name],
                [
                  "Booking",
                  reservationType === "LAB"
                    ? "Whole laboratory"
                    : (selectedSeat?.label ?? "No PC chosen")
                ],
                ["Date", selectedSchedule ? formatDate(selectedSchedule.date) : "Not chosen"],
                [
                  "Time",
                  startTime && endTime ? formatTimeRange(startTime, endTime) : "Not chosen"
                ]
              ].map(([term, detail]) => (
                <div key={term} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                  <dt className="text-slate-500">{term}</dt>
                  <dd className="font-medium text-slate-900">{detail}</dd>
                </div>
              ))}
            </dl>
            <Button
              type="submit"
              fullWidth
              className="mt-5"
              disabled={isSubmittingRequest || Boolean(missingStep)}
            >
              {isSubmittingRequest ? "Sending..." : "Send request"}
            </Button>
            <p className="mt-3 text-sm leading-5 text-slate-500">
              {missingStep ?? "Laboratory staff will review it before the booking is final."}
            </p>
          </div>
        </Card>
      </form>

      <WeeklyScheduleGrid
        schedules={data.schedules ?? []}
        reservations={data.reservations ?? []}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        emptyMessage="Please check again later or ask laboratory staff for assistance."
      />
    </div>
  );
};
