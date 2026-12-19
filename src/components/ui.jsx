/**
 * Small shared building blocks for the v4 screens: cards, fields, buttons,
 * pills, tabs and the quantity stepper. Warm cream / stone / amber palette.
 */
import { useId } from "react";
import { Minus, Plus, Shield, ChefHat, User, Building2, LoaderCircle, Search, X } from "lucide-react";
import Bi from "./Bi.jsx";
import { T, QTY_MAX } from "../lib/constants.js";
import { fmt, tr, useLang } from "../lib/i18n.js";

export const cx = (...parts) => parts.filter(Boolean).join(" ");

/** Elevated card on the cream canvas. */
export function Card({ className = "", children, as: Tag = "section", ...rest }) {
  return (
    <Tag
      className={cx(
        "min-w-0 rounded-3xl border border-stone-200/70 bg-white/90 shadow-[0_1px_2px_rgb(28_25_23/0.04),0_8px_24px_-12px_rgb(28_25_23/0.12)] backdrop-blur",
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ icon: Icon, title, aside, className = "" }) {
  return (
    <div className={cx("flex items-center gap-3 px-4 pt-4 sm:px-5 sm:pt-5", className)}>
      {Icon && (
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">
          <Icon className="h-5 w-5" />
        </span>
      )}
      <h2 className="min-w-0 flex-1 text-base font-extrabold text-stone-900">
        <Bi t={title} />
      </h2>
      {aside}
    </div>
  );
}

const inputCls =
  "w-full min-w-0 rounded-2xl border-2 border-stone-200 bg-stone-50/80 px-3.5 py-2.5 text-base font-semibold text-stone-900 outline-none transition placeholder:font-medium placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15 disabled:opacity-60";

/** Labelled input. `label` is a trilingual entry; extra props go to the <input>. */
export function Field({ label, hint, icon: Icon, className = "", children, ...input }) {
  const id = useId();
  return (
    <div className={cx("min-w-0", className)}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-stone-700">
        <Bi t={label} inline subClassName="text-stone-500" />
      </label>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />}
        {children ?? <input id={id} className={cx(inputCls, Icon && "pl-11")} {...input} />}
      </div>
      {hint && (
        <p className="mt-1 text-xs font-medium text-stone-500">
          <Bi t={hint} inline />
        </p>
      )}
    </div>
  );
}

export function Select({ label, value, onChange, options, placeholder }) {
  const id = useId();
  const lang = useLang();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-stone-700">
        <Bi t={label} inline subClassName="text-stone-500" />
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputCls, "appearance-none pr-8")}>
        {placeholder && (
          <option value="" disabled>
            {tr(placeholder, lang)}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const BUTTONS = {
  primary: "bg-stone-900 text-amber-50 shadow-lg shadow-stone-900/20 hover:bg-stone-800",
  amber: "bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/30 hover:bg-amber-400",
  ghost: "border-2 border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50",
  danger: "bg-red-600 text-white shadow-lg shadow-red-600/20 hover:bg-red-700",
  soft: "bg-stone-100 text-stone-700 hover:bg-stone-200",
  success: "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-700",
};

export function Button({ variant = "primary", size = "md", busy = false, icon: Icon, children, className = "", ...rest }) {
  const sizes = { sm: "px-3 py-2 text-xs rounded-xl", md: "px-4 py-2.5 text-sm rounded-2xl", lg: "px-5 py-3.5 text-base rounded-2xl" };
  return (
    <button
      type="button"
      className={cx(
        "inline-flex min-w-0 items-center justify-center gap-2 font-extrabold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        sizes[size],
        BUTTONS[variant],
        className
      )}
      disabled={busy || rest.disabled}
      {...rest}
    >
      {busy ? <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" /> : Icon && <Icon className="h-4 w-4 shrink-0" />}
      {children}
    </button>
  );
}

export const ROLE_META = {
  admin: { t: T.roleAdmin, icon: Shield, cls: "bg-stone-900 text-amber-300" },
  teamaker: { t: T.roleTeaMaker, icon: ChefHat, cls: "bg-amber-100 text-amber-800" },
  staff: { t: T.roleStaff, icon: User, cls: "bg-sky-100 text-sky-800" },
};

export function RolePill({ role, className = "" }) {
  const m = ROLE_META[role] ?? ROLE_META.staff;
  const Icon = m.icon;
  return (
    <span className={cx("inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold", m.cls, className)}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <Bi t={m.t} inline subClassName="hidden xl:inline" />
    </span>
  );
}

export function DeptBadge({ dept, className = "" }) {
  if (!dept) return null;
  return (
    <span
      className={cx(
        "inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-900",
        className
      )}
      title={dept.name.en}
    >
      <Building2 className="h-3.5 w-3.5 shrink-0 text-amber-600" />
      <span className="truncate">
        <Bi t={dept.name} inline subClassName="hidden lg:inline" />
      </span>
    </span>
  );
}

/** Segmented tabs. tabs: [{ id, t, icon, badge, alert }]; alert: red badge (something needs the user's attention). */
export function Tabs({ tabs, value, onChange, label = "Sections", className = "" }) {
  return (
    <nav
      aria-label={label}
      className={cx(
        "grid gap-1 rounded-3xl border border-stone-200/70 bg-white/80 p-1.5 shadow-sm backdrop-blur",
        tabs.length === 2 ? "grid-cols-2" : tabs.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4",
        className
      )}
    >
      {tabs.map(({ id, t, icon: Icon, badge, alert }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={active ? "page" : undefined}
            className={cx(
              "relative flex min-w-0 items-center justify-center gap-2 rounded-2xl px-2 py-2.5 text-sm font-extrabold transition sm:px-3",
              active ? "bg-stone-900 text-amber-50 shadow-md shadow-stone-900/20" : "text-stone-600 hover:bg-stone-100"
            )}
          >
            {Icon && <Icon className={cx("h-4 w-4 shrink-0", active && "text-amber-400", tabs.length > 2 && "hidden sm:block")} />}
            <Bi t={t} className="min-w-0 items-start text-left leading-tight" />
            {badge > 0 && (
              <span
                className={cx(
                  "absolute -right-1 -top-1 min-w-6 rounded-full px-1.5 py-0.5 text-center text-xs font-black tabular-nums sm:static",
                  alert ? "bg-red-600 text-white ring-2 ring-white" : active ? "bg-amber-400 text-stone-950" : "bg-amber-500 text-white"
                )}
                data-alert={alert ? "true" : undefined}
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

/** − 1 + stepper, 1…QTY_MAX. */
export function QtyStepper({ value, onChange, size = "md", label }) {
  const lang = useLang();
  const big = size === "md";
  const btn = cx(
    "grid shrink-0 place-items-center rounded-xl border-2 border-stone-200 bg-white text-stone-700 transition hover:border-amber-400 hover:text-amber-700 active:scale-90 disabled:opacity-30 disabled:hover:border-stone-200",
    big ? "h-10 w-10" : "h-8 w-8"
  );
  return (
    <div className="inline-flex items-center gap-1.5" role="group" aria-label={label ? `${tr(T.qty, lang)} ${label}` : tr(T.qty, lang)}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="−1">
        <Minus className="h-4 w-4" strokeWidth={3} />
      </button>
      <span className={cx("min-w-8 text-center font-black tabular-nums text-stone-900", big ? "text-xl" : "text-base")} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= QTY_MAX} aria-label="+1">
        <Plus className="h-4 w-4" strokeWidth={3} />
      </button>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, body, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-stone-300/80 bg-white/50 px-6 py-12 text-center">
      {Icon && <Icon className="h-11 w-11 text-stone-300" />}
      {title && (
        <p className="text-lg font-black text-stone-700">
          <Bi t={title} className="items-center" />
        </p>
      )}
      {body && (
        <p className="max-w-sm text-sm text-stone-500">
          <Bi t={body} className="items-center" />
        </p>
      )}
      {children}
    </div>
  );
}

export function Loading() {
  const lang = useLang();
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm font-bold text-stone-500" role="status">
      <LoaderCircle className="h-5 w-5 animate-spin text-amber-600" />
      {tr(T.loading, lang)}
    </div>
  );
}

export function ErrorNote({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-2xl bg-red-50 px-3.5 py-2.5 text-sm font-bold text-red-700 ring-1 ring-red-200">
      {typeof error === "string" ? error : <Bi t={error} />}
    </p>
  );
}

/**
 * Search + filter bar for order lists. Wraps cleanly on phones.
 * selects: [{ id, label: T, value, onChange, options: [{ value, t }] }]
 */
export function FilterBar({ q, onQ, placeholder, selects = [], dates = null, shown, total, active, onClear, extra = null, className = "" }) {
  const lang = useLang();
  return (
    <div className={cx("space-y-2", className)} role="search">
      <div className="flex flex-wrap gap-2">
        <label className="relative min-w-0 flex-1 basis-full sm:basis-64">
          <span className="sr-only">{tr(placeholder, lang)}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => onQ(e.target.value)}
            placeholder={tr(placeholder, lang)}
            className="w-full min-w-0 rounded-2xl border-2 border-stone-200 bg-white py-2 pl-9 pr-3 text-sm font-semibold outline-none transition placeholder:font-medium placeholder:text-stone-400 focus:border-amber-500"
          />
        </label>
        {selects.map((f) => (
          <select
            key={f.id}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
            aria-label={f.label.en}
            data-filter={f.id}
            className={cx(
              "min-w-0 flex-1 basis-[8.5rem] rounded-2xl border-2 bg-white px-3 py-2 text-sm font-bold text-stone-700 outline-none transition focus:border-amber-500 sm:flex-none sm:basis-auto",
              f.value !== f.options[0].value ? "border-amber-400 bg-amber-50" : "border-stone-200"
            )}
          >
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {tr(o.t, lang)}
              </option>
            ))}
          </select>
        ))}
      </div>
      {dates && (
        <div className="flex flex-wrap gap-2" data-testid="date-range">
          {[
            { key: "from", t: T.dateFrom, value: dates.from, onChange: dates.onFrom, max: dates.to || dates.max },
            { key: "to", t: T.dateTo, value: dates.to, onChange: dates.onTo, min: dates.from, max: dates.max },
          ].map((d) => (
            <label
              key={d.key}
              className={cx(
                "flex min-w-0 flex-1 basis-full items-center gap-2 rounded-2xl border-2 bg-white py-1 pl-3 pr-1 min-[440px]:basis-[9.5rem] text-sm font-bold text-stone-600 transition focus-within:border-amber-500",
                d.value ? "border-amber-400 bg-amber-50" : "border-stone-200"
              )}
            >
              <span className="shrink-0">{tr(d.t, lang)}</span>
              <input
                type="date"
                value={d.value}
                min={d.min || undefined}
                max={d.max || undefined}
                onChange={(e) => d.onChange(e.target.value)}
                data-date={d.key}
                className="min-w-0 flex-1 bg-transparent py-1 text-sm font-bold text-stone-800 outline-none"
              />
            </label>
          ))}
        </div>
      )}
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-2 px-1 text-xs font-bold text-stone-500">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span data-testid="filter-count">{fmt(tr(T.showingOf, lang), { n: shown, total })}</span>
          {extra}
        </span>
        {active && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 rounded-full bg-stone-900 px-2.5 py-1 text-xs font-extrabold text-amber-50 transition hover:bg-stone-700"
          >
            <X className="h-3.5 w-3.5" />
            {tr(T.clearFilters, lang)}
          </button>
        )}
      </div>
    </div>
  );
}
