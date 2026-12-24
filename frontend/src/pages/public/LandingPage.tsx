import { useEffect } from "react";
import { Link } from "react-router-dom";

import { ConflictTimeline } from "../../components/landing/ConflictTimeline";
import { RoleTour } from "../../components/landing/RoleTour";
import { RoomDemo } from "../../components/landing/RoomDemo";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22c7f2]";
const primaryLink = `inline-flex min-h-12 items-center justify-center rounded-lg bg-[#1a4be8] px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-[#3565fb] ${focusRing}`;
const secondaryLink = `inline-flex min-h-12 items-center justify-center rounded-lg border border-[#3a4b72] px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:border-[#8fa5d6] ${focusRing}`;
const container = "mx-auto w-full max-w-[82rem] px-4 sm:px-8";

export const LandingPage = () => {
  useEffect(() => {
    document.title = "ComPort | Computer lab reservations";
  }, []);

  return (
    <div className="bg-[#070c18] font-body text-[#e9eef9]">
      <header className={`${container} flex h-20 items-center justify-between gap-4`}>
        <Link to="/" className={`flex items-center gap-3 rounded ${focusRing}`}>
          <img src="/comport-logo.png" alt="" className="h-10 w-10 rounded-lg" />
          <span className="font-display text-xl font-bold text-white">ComPort</span>
        </Link>
        <nav aria-label="Account" className="flex items-center gap-1 sm:gap-3">
          <Link
            to="/login"
            className={`inline-flex min-h-11 items-center rounded-lg px-3 text-[0.9375rem] font-semibold text-[#c9d6f2] hover:text-white ${focusRing}`}
          >
            Log in
          </Link>
          <Link
            to="/register"
            className={`hidden min-h-11 items-center rounded-lg border border-[#3a4b72] px-4 text-[0.9375rem] font-semibold text-white transition-colors hover:border-[#8fa5d6] sm:inline-flex ${focusRing}`}
          >
            Create account
          </Link>
        </nav>
      </header>

      <main>
        <section
          className={`${container} grid gap-10 pb-20 pt-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:items-center lg:gap-16 lg:pb-28 lg:pt-10`}
        >
          <div>
            <h1 className="max-w-[15ch] text-balance font-display text-[clamp(2.6rem,6vw,4.1rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-white">
              Know your PC is free before you walk to the lab.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-8 text-[#b4c2e0]">
              ComPort is a reservation system for school computer labs. Students request a PC or a
              whole room, staff approve it, and anything that would clash is refused.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className={primaryLink}>
                Create a student account
              </Link>
              <a href="#try" className={`${secondaryLink} lg:hidden`}>
                Try a booking
              </a>
            </div>
          </div>
          <div id="try" className="scroll-mt-4">
            <RoomDemo />
          </div>
        </section>

        <section className="border-t border-[#24314f] bg-[#0b1222]">
          <div className={`${container} py-20 lg:py-28`}>
            <h2 className="max-w-[18ch] text-balance font-display text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.04] text-white">
              What ComPort refuses to book
            </h2>
            <p className="mt-5 max-w-[38rem] text-base leading-7 text-[#b4c2e0]">
              The server checks these rules on every request, so two people pressing send at the
              same moment can't both get the seat.
            </p>
            <div className="mt-12">
              <ConflictTimeline />
            </div>
          </div>
        </section>

        <section className="bg-[#f1f4fa] text-slate-900">
          <div className={`${container} py-20 lg:py-28`}>
            <h2 className="max-w-[20ch] text-balance font-display text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.04]">
              Each role gets its own workspace
            </h2>
            <div className="mt-10">
              <RoleTour />
            </div>
            <p className="mt-10 max-w-[44rem] text-base leading-7 text-slate-700">
              Every role also has the ComPort Assistant. It answers questions such as which rooms are
              open this week, and it asks for confirmation before it changes anything.
            </p>
          </div>
        </section>

        <section className={`${container} py-20 lg:py-24`}>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="max-w-[16ch] text-balance font-display text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.04] text-white">
              Reserve your first session
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className={primaryLink}>
                Create a student account
              </Link>
              <Link to="/login" className={secondaryLink}>
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#24314f]">
        <div
          className={`${container} flex flex-col gap-2 py-8 text-sm text-[#9fb0d3] sm:flex-row sm:justify-between`}
        >
          <p>ComPort, computer lab reservations</p>
          <p>Built with React, Express, Prisma and PostgreSQL</p>
        </div>
      </footer>
    </div>
  );
};
