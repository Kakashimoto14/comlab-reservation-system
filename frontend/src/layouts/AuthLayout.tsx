import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";

const titles: Record<string, string> = {
  "/login": "Log in",
  "/register": "Create account",
  "/forgot-password": "Forgot password",
  "/reset-password": "Reset password",
  "/verify-email": "Verify email"
};

export const AuthLayout = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const title = titles[pathname];
    document.title = title ? `${title} | ComPort` : "ComPort";
  }, [pathname]);

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-slate-50 lg:grid-rows-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col justify-between bg-ink-950 px-4 py-4 text-white sm:px-8 lg:p-12">
        <Link
          to="/"
          className="flex w-fit items-center gap-3 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#22c7f2]"
        >
          <img src="/comport-logo.png" alt="" className="h-10 w-10 rounded-lg" />
          <span className="font-display text-xl font-bold">ComPort</span>
        </Link>
        <div className="hidden lg:block">
          <p className="max-w-[14ch] text-balance font-display text-5xl font-extrabold leading-[1.02] tracking-[-0.03em]">
            Your seat in the lab, sorted before you get there.
          </p>
          <p className="mt-5 max-w-md text-base leading-7 text-[#b4c2e0]">
            Request a PC or a whole room, and follow it until laboratory staff approve it.
          </p>
        </div>
        <p className="hidden text-sm text-[#9fb0d3] lg:block">Computer lab reservations</p>
      </div>
      <main className="flex items-start justify-center px-4 py-8 sm:px-8 lg:items-center lg:py-12">
        <Outlet />
      </main>
    </div>
  );
};
