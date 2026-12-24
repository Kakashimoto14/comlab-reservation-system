import clsx from "clsx";
import { useRef, useState } from "react";

const roles = [
  {
    id: "student",
    label: "Students",
    image: "/tour/student.webp",
    alt: "The booking page, with a PC picked on the seat map and the request summary beside it",
    points: [
      "See which PCs are free at the time they need",
      "Request one PC or the whole room, with a reason",
      "Follow each request and cancel it while it is pending"
    ]
  },
  {
    id: "staff",
    label: "Lab staff",
    image: "/tour/staff.webp",
    alt: "The reservation list, with status, room, schedule and remarks for each request",
    points: [
      "Approve or reject requests and leave a remark",
      "Publish the hours their room is open",
      "Mark a PC as in use or under maintenance"
    ]
  },
  {
    id: "admin",
    label: "Admins",
    image: "/tour/admin.webp",
    alt: "The reports page, with reservation totals, a status chart and demand by laboratory",
    points: [
      "Manage rooms, users and staff assignments",
      "Block dates for holidays and maintenance",
      "Filter reports and export them as CSV"
    ]
  }
];

export const RoleTour = () => {
  const [activeId, setActiveId] = useState(roles[0].id);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = roles.find((role) => role.id === activeId) ?? roles[0];

  const moveTo = (index: number) => {
    const next = (index + roles.length) % roles.length;
    setActiveId(roles[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Roles" className="flex border-b border-slate-300">
        {roles.map((role, index) => (
          <button
            key={role.id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            id={`role-tab-${role.id}`}
            type="button"
            role="tab"
            aria-selected={role.id === activeId}
            aria-controls="role-panel"
            tabIndex={role.id === activeId ? 0 : -1}
            className={clsx(
              "-mb-px min-h-12 border-b-2 px-4 text-[0.9375rem] font-semibold transition-colors first:pl-0 sm:px-6",
              "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500",
              role.id === activeId
                ? "border-brand-600 text-slate-900"
                : "border-transparent text-slate-600 hover:text-slate-900"
            )}
            onClick={() => setActiveId(role.id)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                moveTo(index + 1);
              } else if (event.key === "ArrowLeft") {
                moveTo(index - 1);
              }
            }}
          >
            {role.label}
          </button>
        ))}
      </div>

      <div
        id="role-panel"
        role="tabpanel"
        aria-labelledby={`role-tab-${active.id}`}
        className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-12"
      >
        <ul className="divide-y divide-slate-300 border-b border-slate-300 lg:border-t">
          {active.points.map((point) => (
            <li key={point} className="py-4 text-base leading-6 text-slate-700">
              {point}
            </li>
          ))}
        </ul>
        <img
          key={active.id}
          src={active.image}
          alt={active.alt}
          width={1440}
          height={900}
          loading="lazy"
          className="h-auto w-full rounded-xl border border-slate-300 bg-white"
        />
      </div>
    </div>
  );
};
