import clsx from "clsx";
import { LogOut, X } from "lucide-react";
import { NavLink } from "react-router-dom";

import { useRoleRoutes } from "../../hooks/useRoleRoutes";
import { useAuth } from "../../store/AuthContext";
import { APP_SHORT_NAME } from "../../utils/constants";

type SidebarProps = {
  onClose?: () => void;
  onNavigate?: () => void;
};

const utilityLabels = new Set(["Profile", "Laboratory Guide"]);

export const Sidebar = ({ onClose, onNavigate }: SidebarProps) => {
  const links = useRoleRoutes();
  const { logout } = useAuth();
  const primaryLinks = links.filter((link) => !utilityLabels.has(link.label));
  const utilityLinks = links.filter((link) => utilityLabels.has(link.label));

  return (
    <aside className="flex h-full min-h-0 flex-col bg-ink-950 text-slate-100">
      <div className="shrink-0 px-5 pb-5 pt-5">
        <div className="flex items-center gap-3">
          <img
            src="/comport-logo.png"
            alt="ComPort logo"
            className="h-10 w-10 rounded-xl"
          />
          <div className="min-w-0">
            <p className="font-display text-lg font-bold text-white">{APP_SHORT_NAME}</p>
            <p className="text-xs text-slate-400">Computer lab reservations</p>
          </div>
          {onClose ? (
            <button
              type="button"
              aria-label="Close navigation menu"
              className="ml-auto rounded-2xl p-2 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {primaryLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              clsx(
                "flex items-center gap-3 min-h-11 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-brand-600 text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )
            }
          >
            <link.icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 px-3 pb-5 pt-4">
        {utilityLinks.length ? (
          <nav className="mb-1 space-y-1">
            {utilityLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  clsx(
                    "flex items-center gap-3 min-h-11 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-brand-600 text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )
                }
              >
                <link.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{link.label}</span>
              </NavLink>
            ))}
          </nav>
        ) : null}
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          onClick={() => {
            onNavigate?.();
            logout();
          }}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Logout
        </button>
      </div>
    </aside>
  );
};
