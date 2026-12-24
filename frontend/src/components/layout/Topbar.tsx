import { Menu } from "lucide-react";
import { forwardRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../../store/AuthContext";
import { APP_SHORT_NAME, roleLabels } from "../../utils/constants";
import { NotificationCenter } from "./NotificationCenter";

const routeTitles = [
  { match: "/student/dashboard", title: "Dashboard" },
  { match: "/student/laboratories", title: "Reserve Laboratory" },
  { match: "/student/reservations", title: "My Reservations" },
  { match: "/laboratory-guide", title: "Laboratory Guide" },
  { match: "/dashboard", title: "Operations Dashboard" },
  { match: "/management/users", title: "Users" },
  { match: "/management/laboratories/assign-staff", title: "Assign Staff" },
  { match: "/management/laboratories", title: "Laboratories" },
  { match: "/management/schedules", title: "Schedules" },
  { match: "/management/reservations", title: "Reservations" },
  { match: "/management/calendar", title: "Calendar" },
  { match: "/management/reports", title: "Reports" },
  { match: "/profile", title: "Profile" }
];

const todayLabel = () =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date());

export const Topbar = forwardRef<HTMLButtonElement, { onOpenMenu: () => void }>(
  ({ onOpenMenu }, menuButtonRef) => {
    const { pathname } = useLocation();
    const { user } = useAuth();

    useEffect(() => {
      // The assistant page sets its own title.
      if (pathname.startsWith("/assistant")) {
        return;
      }

      const title = routeTitles.find((item) => pathname.startsWith(item.match))?.title;
      document.title = title ? `${title} | ${APP_SHORT_NAME}` : APP_SHORT_NAME;
    }, [pathname]);

    return (
      <header className="relative z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label="Open navigation menu"
            className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
            onClick={onOpenMenu}
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="font-display text-base font-bold text-slate-900 lg:hidden">
            {APP_SHORT_NAME}
          </p>
          <p className="hidden text-sm text-slate-600 lg:block">{todayLabel()}</p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <NotificationCenter />
          {user ? (
            <Link
              to="/profile"
              aria-label="Open your profile"
              className="flex items-center gap-3 rounded-xl p-1 transition-colors hover:bg-slate-50 sm:pr-3"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink-900 text-xs font-semibold text-white">
                {user.firstName.charAt(0)}
                {user.lastName.charAt(0)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block max-w-40 truncate text-sm font-semibold leading-5 text-slate-900">
                  {user.firstName} {user.lastName}
                </span>
                <span className="block text-xs leading-4 text-slate-500">
                  {roleLabels[user.role]}
                </span>
              </span>
            </Link>
          ) : null}
        </div>
      </header>
    );
  }
);

Topbar.displayName = "Topbar";
