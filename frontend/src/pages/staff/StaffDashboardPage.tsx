import { useQuery } from "@tanstack/react-query";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  Filler
} from "chart.js";
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock3
} from "lucide-react";
import { useMemo } from "react";
import { Line } from "react-chartjs-2";
import { Link } from "react-router-dom";

import { dashboardApi, reservationApi } from "../../api/services";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { formatDate, formatDateTime, formatTimeRange, fullName } from "../../utils/format";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

const DAY_MS = 86_400_000;
const WAITING_LIMIT = 5;

/** The API returns only days that had requests. Fill in the quiet ones. */
const fillTrend = (trends: Array<{ date: string; count: number }>) => {
  const counts = new Map(trends.map((item) => [item.date, item.count]));

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(Date.now() - (6 - index) * DAY_MS);

    return {
      label: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC"
      }).format(day),
      count: counts.get(day.toISOString().slice(0, 10)) ?? 0
    };
  });
};

export const StaffDashboardPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardApi.get
  });

  const recentActivity = data?.recentActivity ?? [];
  const { data: reservations } = useQuery({
    queryKey: ["reservations"],
    queryFn: reservationApi.list
  });
  const waiting = useMemo(
    () =>
      (reservations ?? [])
        .filter((reservation) => reservation.status === "PENDING")
        .sort((left, right) =>
          `${left.reservationDate}${left.startTime}`.localeCompare(
            `${right.reservationDate}${right.startTime}`
          )
        ),
    [reservations]
  );
  const trend = useMemo(() => fillTrend(data?.trends ?? []), [data?.trends]);
  const hasTrendData = trend.some((item) => item.count > 0);

  const chartData = {
    labels: trend.map((item) => item.label),
    datasets: [
      {
        label: "Requests",
        data: trend.map((item) => item.count),
        borderColor: "#1a4be8",
        backgroundColor: "rgba(26, 75, 232, 0.08)",
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: "#1a4be8",
        tension: 0,
        fill: true
      }
    ]
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Operations Dashboard"
          description="Monitor overall reservation performance, pending requests, and recent system activity."
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {["Total Reservations", "Pending Requests", "Approved Requests", "Laboratories"].map(
            (title) => (
              <Card key={title} className="min-h-36">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-3">
                    <div className="h-3 w-28 animate-pulse rounded-full bg-slate-200" />
                    <div className="h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
                  </div>
                  <div className="h-11 w-11 animate-pulse rounded-2xl bg-slate-100" />
                </div>
                <div className="mt-5 h-3 w-full animate-pulse rounded-full bg-slate-100" />
                <span className="sr-only">Loading {title}</span>
              </Card>
            )
          )}
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
          <Card className="min-h-[28rem]">
            <div className="h-6 w-44 animate-pulse rounded-full bg-slate-200" />
            <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded-full bg-slate-100" />
            <div className="mt-8 h-72 animate-pulse rounded-2xl bg-slate-50" />
          </Card>

          <Card className="flex min-h-[28rem] flex-col">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 animate-pulse rounded-2xl bg-slate-100" />
              <div className="space-y-3">
                <div className="h-5 w-36 animate-pulse rounded-full bg-slate-200" />
                <div className="h-3 w-48 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="flex gap-3 rounded-2xl border border-slate-100 p-3">
                  <div className="mt-1 h-2.5 w-2.5 animate-pulse rounded-full bg-slate-200" />
                  <div className="flex-1 space-y-3">
                    <div className="h-4 w-full animate-pulse rounded-full bg-slate-100" />
                    <div className="h-3 w-32 animate-pulse rounded-full bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Dashboard"
        description="Monitor overall reservation performance, pending requests, and recent system activity."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          title="Total Reservations"
          value={data?.totals.reservations ?? 0}
          helper="All requests recorded in the system."
          icon={ClipboardList}
        />
        <StatCard
          title="Pending Requests"
          value={data?.totals.pending ?? 0}
          helper="Reservations waiting for review."
          icon={Clock3}
        />
        <StatCard
          title="Approved Requests"
          value={data?.totals.approved ?? 0}
          helper="Current approved laboratory sessions."
          icon={CheckCircle2}
        />
        <StatCard
          title="Laboratories"
          value={data?.totals.laboratories ?? 0}
          helper="Published and manageable rooms."
          icon={Building2}
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(20rem,0.75fr)]">
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Waiting for review</h2>
                <p className="mt-1 text-sm text-slate-500">Earliest sessions first.</p>
              </div>
              <Link
                to="/management/reservations"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                Open reservations
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {waiting.length ? (
              <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                {waiting.slice(0, WAITING_LIMIT).map((reservation) => (
                  <li
                    key={reservation.id}
                    className="grid gap-1 py-4 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-4"
                  >
                    <div className="text-sm">
                      <p className="font-semibold text-slate-900">
                        {formatDate(reservation.reservationDate)}
                      </p>
                      <p className="text-slate-500">
                        {formatTimeRange(reservation.startTime, reservation.endTime)}
                      </p>
                    </div>
                    <div className="min-w-0 text-sm">
                      <p className="font-semibold text-slate-900">
                        {reservation.laboratory?.roomCode},{" "}
                        {reservation.pc?.pcNumber ?? "whole laboratory"}
                      </p>
                      <p className="text-slate-500">
                        {fullName(reservation.student?.firstName, reservation.student?.lastName)}:{" "}
                        {reservation.purpose}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
                Nothing is waiting for review.
              </p>
            )}
          </Card>

          <Card className="flex flex-col">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Requests this week</h2>
                <p className="mt-1 text-sm text-slate-500">
                  New requests per day, last seven days.
                </p>
              </div>
            </div>
            <div className="mt-6 h-64">
              {hasTrendData ? (
                <Line
                  data={chartData}
                  options={{
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      x: { grid: { display: false } },
                      y: { beginAtZero: true, suggestedMax: 4, ticks: { precision: 0 } }
                    }
                  }}
                />
              ) : (
                <EmptyState
                  title="No trend data yet"
                  description="Reservation charts will appear once users begin creating requests."
                />
              )}
            </div>
          </Card>
        </div>

        <Card className="flex flex-col">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-slate-900">Recent Activity</h2>
                <p className="text-sm text-slate-500">Latest actions in the system.</p>
              </div>
            </div>
          </div>

          {recentActivity.length ? (
            <div className="mt-6 max-h-80 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-2">
              <div className="space-y-1">
                {recentActivity.map((activity, index) => (
                  <div key={activity.id} className="relative flex gap-3 py-3">
                    {index < recentActivity.length - 1 ? (
                      <span className="absolute left-[5px] top-7 h-[calc(100%-1rem)] w-px bg-slate-200" />
                    ) : null}
                    <span className="relative mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-white bg-brand-600 shadow-[0_0_0_2px_rgba(53,86,146,0.14)]" />
                    <div className="min-w-0 flex-1 rounded-2xl px-2 pb-2">
                      <p className="text-sm font-medium leading-6 text-slate-800">
                        {activity.description}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-400">
                        {formatDateTime(activity.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {recentActivity.length > 6 ? (
                <div className="sticky bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />
              ) : null}
            </div>
          ) : (
            <div className="mt-6 flex flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
              <div>
                <Activity className="mx-auto h-8 w-8 text-brand-500" />
                <h3 className="mt-3 text-sm font-semibold text-slate-800">No activity logs</h3>
                <p className="mt-1 max-w-xs text-sm text-slate-500">
                  Administrative and reservation activity will appear here.
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
