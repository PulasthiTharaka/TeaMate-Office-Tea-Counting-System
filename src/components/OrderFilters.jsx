import { useMemo, useState } from "react";
import { T } from "../lib/constants.js";
import { DEFAULT_FILTERS, filterOrders, filtersActive } from "../lib/filters.js";
import { tr, useLang } from "../lib/i18n.js";
import { averageServeMs, formatElapsed } from "../lib/timeline.js";
import { Timer } from "lucide-react";
import HistoryList from "./HistoryList.jsx";
import { Card, FilterBar } from "./ui.jsx";

/** From / To pickers for FilterBar, shown while the date filter is "Custom dates". */
export function datePickers(filters, set, today) {
  return filters.range === "custom" ? { from: filters.fromDate, to: filters.toDate, onFrom: set("fromDate"), onTo: set("toDate"), max: today } : null;
}

/** Filter state for an order list: [filters, set(key, value), clear(), active]. */
export function useOrderFilters(defaults = {}) {
  const base = useMemo(() => ({ ...DEFAULT_FILTERS, ...defaults }), [JSON.stringify(defaults)]);
  const [filters, setFilters] = useState(base);
  const set = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }));
  const clear = () => setFilters(base);
  return [filters, set, clear, filtersActive(filters, base)];
}

/** Select definitions for FilterBar. kitchen: "To serve" wording; personal: "Personal" instead of "Staff". */
export function statusSelect(value, onChange, { kitchen = false } = {}) {
  return {
    id: "status",
    label: T.filterStatus,
    value,
    onChange,
    options: [
      { value: "all", t: T.allStatuses },
      { value: "pending", t: kitchen ? T.toServe : T.pending },
      { value: "served", t: T.servedAwaiting },
      { value: "received", t: T.received },
    ],
  };
}

export function typeSelect(value, onChange, { personal = false } = {}) {
  return {
    id: "type",
    label: T.filterType,
    value,
    onChange,
    options: [
      { value: "all", t: T.allTypes },
      { value: "staff", t: personal ? T.typePersonal : T.staffLabel },
      { value: "guest", t: T.guestBadge },
    ],
  };
}

/** Date range; the first option is the default ("all" for history lists). */
export function rangeSelect(value, onChange, order = ["all", "today", "7", "30", "custom"]) {
  const t = { today: T.rangeToday, 7: T.rangeLast7, 30: T.rangeLast30, all: T.rangeAll, custom: T.rangeCustom };
  return { id: "range", label: T.filterDate, value, onChange, options: order.map((v) => ({ value: v, t: t[v] })) };
}

export function deptSelect(value, onChange, departments) {
  return {
    id: "dept",
    label: T.department,
    value,
    onChange,
    options: [{ value: "all", t: T.allDepartments }, ...departments.map((d) => ({ value: d.id, t: d.name }))],
  };
}

/**
 * A history list (owner shown) with its own search + filter bar: the tea maker's
 * department history and the admin's recent orders.
 * departments: show the department filter; users: lets a search match who served an order.
 */
export function FilteredHistory({ orders, today, placeholder, departments = null, users = null, title, emptyBody }) {
  const lang = useLang();
  const [filters, set, clear, active] = useOrderFilters();
  const lookups = useMemo(
    () => ({
      deptName: (id) => {
        const d = departments?.find((x) => x.id === id);
        return d ? [d.name.en, d.name.si, d.name.ta].filter(Boolean).join(" ") : id;
      },
      userName: (uid) => users?.find((u) => u.uid === uid)?.displayName ?? "",
    }),
    [departments, users]
  );
  const shown = useMemo(() => (orders ? filterOrders(orders, filters, { today, ...lookups }) : null), [orders, filters, today, lookups]);
  const avg = useMemo(() => averageServeMs(shown), [shown]);
  const selects = [
    ...(departments ? [deptSelect(filters.dept, set("dept"), departments)] : []),
    statusSelect(filters.status, set("status")),
    typeSelect(filters.type, set("type")),
    rangeSelect(filters.range, set("range")),
  ];
  return (
    <div className="space-y-4" lang={lang === "all" ? "en" : lang}>
      <Card className="p-3 sm:p-4">
        <FilterBar
          q={filters.q}
          onQ={set("q")}
          placeholder={placeholder}
          selects={selects}
          shown={shown?.length ?? 0}
          total={orders?.length ?? 0}
          active={active}
          onClear={clear}
          dates={datePickers(filters, set, today)}
          extra={
            avg !== null && (
              <span data-testid="avg-serve" className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800">
                <Timer className="h-3.5 w-3.5" />
                {tr(T.avgServe, lang)}: {formatElapsed(avg, lang === "all" ? "en" : lang)}
              </span>
            )
          }
        />
      </Card>
      <HistoryList orders={shown} showOwner title={title} emptyBody={active ? T.noMatches : emptyBody} />
    </div>
  );
}
