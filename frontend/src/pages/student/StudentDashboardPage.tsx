import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Bot,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { Link } from "react-router-dom";

import { dashboardApi } from "../../api/services";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { formatDate, formatTimeRange } from "../../utils/format";

const reservationSteps = [
  "Choose a lab",
  "Select schedule",
  "Submit request",
  "Wait for approval"
];

const statusExplanations = [
  { status: "PENDING", description: "Waiting for approval" },
  { status: "APPROVED", description: "Accepted by laboratory staff" },
  { status: "CANCELLED", description: "Reservation cancelled" },
  { status: "COMPLETED", description: "Session finished" }
] as const;

const assistantPrompts = [
  "How do I reserve a laboratory?",
  "Where can I see my reservation?",
  "What schedules are available?",
  "What does pending mean?"
];

export const StudentDashboardPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardApi.get
  });

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading dashboard">
        <div className="h-16 max-w-md animate-pulse rounded-xl bg-slate-200/70" />
        <div className="h-52 animate-pulse rounded-xl bg-slate-200/70" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-32 animate-pulse rounded-xl bg-slate-200/70" />
          ))}
        </div>
      </div>
    );
  }

  const reservationStats = [
    {
      title: "Pending",
      value: data?.totals.pending ?? 0,
      helper: "Waiting for approval.",
      icon: Clock3
    },
    {
      title: "Approved",
      value: data?.totals.approved ?? 0,
      helper: "Ready to use.",
      icon: CalendarCheck2
    },
    {
      title: "Completed",
      value: data?.totals.completed ?? 0,
      helper: "Finished sessions.",
      icon: CheckCircle2
    },
    {
      title: "Open laboratories",
      value: data?.totals.availableLaboratories ?? 0,
      helper: "Open for reservations.",
      icon: Building2
    }
  ];

  return (
    <div>
      <PageHeader
        title="Student Dashboard"
        description="Book a computer laboratory and follow the status of your requests."
      />

      <section className="mb-6 rounded-xl bg-ink-900 p-5 text-white sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold leading-tight">Reserve a computer laboratory</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Pick an open schedule, choose one PC or the whole room, and send your request.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/student/laboratories">
              <Button fullWidth>
                Reserve Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/student/reservations">
              <Button
                fullWidth
                variant="outline"
                className="!border-white/25 !bg-transparent !text-white hover:!bg-white/10"
              >
                My Reservations
              </Button>
            </Link>
          </div>
        </div>

        <ol className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/15 pt-5 xl:grid-cols-4">
          {reservationSteps.map((step, index) => (
            <li key={step} className="flex items-baseline gap-2.5 text-sm text-slate-200">
              <span className="font-display font-bold tabular-nums text-[#22c7f2]">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {reservationStats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_20rem]">
        <Card>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Recent Reservations</h2>
              <p className="mt-1 text-sm text-slate-500">
                Track your latest requests and status updates.
              </p>
            </div>
            <Link to="/student/reservations">
              <Button variant="outline" className="w-full sm:w-auto">
                View all
              </Button>
            </Link>
          </div>

          {data?.recentReservations?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentReservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className="py-4 first:pt-0 last:pb-0 sm:flex sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">
                      {reservation.laboratory?.name} ({reservation.laboratory?.roomCode})
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatDate(reservation.reservationDate)} |{" "}
                      {formatTimeRange(reservation.startTime, reservation.endTime)}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">{reservation.purpose}</p>
                  </div>
                  <div className="mt-3 shrink-0 sm:ml-4 sm:mt-0">
                    <StatusBadge status={reservation.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No reservations yet"
              description="Your latest reservation requests will appear here."
            />
          )}
        </Card>

        <Card className="!p-5">
          <h2 className="text-lg font-semibold text-slate-900">Status Guide</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {statusExplanations.map((item) => (
              <div
                key={item.status}
                className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <StatusBadge status={item.status} />
                <p className="text-right text-sm text-slate-500">{item.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-6 !p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <Bot className="h-6 w-6 shrink-0 text-brand-600" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">ComPort Assistant</h2>
              <p className="mt-1 text-sm text-slate-500">Pick a question, or ask your own.</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <div className="flex flex-wrap gap-2">
              {assistantPrompts.map((prompt) => (
                <Link
                  key={prompt}
                  to="/assistant"
                  state={{ draft: prompt }}
                  className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-3 text-sm font-medium text-slate-700 transition-colors hover:border-brand-500 hover:text-brand-700"
                >
                  {prompt}
                </Link>
              ))}
            </div>
            <Link to="/assistant">
              <Button variant="outline" className="w-full sm:w-auto">
                Open ComPort Assistant
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};
