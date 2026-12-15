import { ClipboardList, ChefHat } from "lucide-react";
import Bi from "./Bi.jsx";
import { T } from "../lib/constants.js";

export default function TabSwitcher({ tab, onChange, pendingCount }) {
  const tabs = [
    { id: "order", t: T.orderTab, icon: ClipboardList },
    { id: "kitchen", t: T.kitchenTab, icon: ChefHat, badge: pendingCount },
  ];

  return (
    <nav className="grid grid-cols-2 gap-1.5 rounded-3xl border border-stone-200/80 bg-white p-1.5 shadow-sm" aria-label="View">
      {tabs.map(({ id, t, icon: Icon, badge }) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-w-0 items-center justify-center gap-2 rounded-2xl px-2.5 py-3 sm:gap-2.5 sm:px-3 text-sm font-extrabold transition sm:text-base ${
              active ? "bg-stone-900 text-amber-50 shadow-md shadow-stone-900/20" : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <Icon className={`h-5 w-5 shrink-0 ${active ? "text-amber-400" : ""}`} />
            <Bi t={t} className="min-w-0 items-start text-left leading-tight [overflow-wrap:anywhere]" />
            {badge > 0 && (
              <span
                className={`absolute -right-1.5 -top-1.5 min-w-7 rounded-full px-2 py-0.5 text-center text-sm font-black tabular-nums shadow-sm sm:static sm:ml-1 sm:shadow-none ${
                  active ? "bg-amber-400 text-stone-950" : "bg-amber-500 text-white"
                }`}
                aria-label={`${badge} pending`}
              >
                {badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
