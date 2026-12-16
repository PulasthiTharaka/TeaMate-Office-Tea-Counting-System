import { useEffect, useRef } from "react";
import {
  Coffee,
  QrCode,
  Wifi,
  WifiOff,
  HardDrive,
  TriangleAlert,
  Clock,
  CalendarDays,
  LogOut,
  Building2,
} from "lucide-react";
import Bi from "./Bi.jsx";
import LanguageSwitcher from "./LanguageSwitcher.jsx";
import { DeptBadge, RolePill, cx } from "./ui.jsx";
import { SESSIONS, T } from "../lib/constants.js";
import { LOCALES, sub, tr, useLang } from "../lib/i18n.js";
import {
  cutoffInfo,
  formatClock,
  formatDateLabel,
  formatDuration,
} from "../lib/time.js";

function ConnectionPill({ status }) {
  const variants = {
    live: {
      cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
      icon: Wifi,
      t: T.live,
      pulse: true,
    },
    connecting: {
      cls: "border-stone-200 bg-stone-50 text-stone-500",
      icon: Wifi,
      t: T.connecting,
    },
    offline: {
      cls: "border-amber-200 bg-amber-50 text-amber-800",
      icon: WifiOff,
      t: T.offline,
    },
    error: {
      cls: "border-red-200 bg-red-50 text-red-700",
      icon: TriangleAlert,
      t: T.syncError,
    },
    local: {
      cls: "border-stone-200 bg-stone-50 text-stone-600",
      icon: HardDrive,
      t: T.localOnly,
    },
  };
  const v = variants[status.state] ?? variants.connecting;
  const Icon = v.icon;
  const title =
    status.state === "local"
      ? "Firebase isn't configured: data is saved in this browser only. See README."
      : (status.error ?? undefined);
  return (
    <span
      title={title}
      className={cx(
        "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold",
        v.cls,
      )}
    >
      {v.pulse ? (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
      ) : (
        <Icon className="h-3.5 w-3.5" />
      )}
      <span className="sr-only lg:not-sr-only">
        <Bi t={v.t} inline subClassName="hidden xl:inline" />
      </span>
    </span>
  );
}

function CutoffText({ session, now }) {
  const lang = useLang();
  const info = cutoffInfo(session, new Date(now));
  if (session === "morning" && info.state === "open") {
    const secondary = sub(T.until1pm, lang);
    return (
      <span>
        {tr(T.closesIn, lang)}{" "}
        <b className="tabular-nums text-amber-700">
          {formatDuration(info.msLeft)}
        </b>
        <span className="opacity-70">
          {" "}
          · {tr(T.until1pm, lang)}
          {secondary && ` · ${secondary}`}
        </span>
      </span>
    );
  }
  const t =
    info.state === "closed"
      ? T.closedAt1pm
      : info.state === "upcoming"
        ? T.opensAt1pm
        : T.openAllDay;
  return <Bi t={t} inline />;
}

/** Department picker for tea makers with more than one department. */
function DeptSwitcher({ depts, value, onChange }) {
  const lang = useLang();
  return (
    <label className="relative flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 py-1 pl-2.5 pr-2 text-xs font-extrabold text-amber-900">
      <Building2 className="h-3.5 w-3.5 shrink-0 text-amber-600" />
      <span className="sr-only">{tr(T.department, lang)}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 max-w-44 cursor-pointer appearance-none truncate bg-transparent pr-3 outline-none"
      >
        {depts.map((d) => (
          <option key={d.id} value={d.id}>
            {tr(d.name, lang)}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2 text-[9px]">▼</span>
    </label>
  );
}

export default function Header({
  profile,
  dept,
  depts = [],
  onDeptChange,
  now,
  session,
  activeSession,
  onSessionChange,
  showSessions = true,
  status,
  onShare,
  lang,
  onLangChange,
  onSignOut,
}) {
  const locale = LOCALES[lang];
  const ref = useRef(null);

  // Publish the header's live height (it grows in "All" language mode) so sticky panels sit below it.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() =>
      document.documentElement.style.setProperty(
        "--header-h",
        `${Math.ceil(el.offsetHeight)}px`,
      ),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header
      ref={ref}
      className="relative z-30 border-b border-stone-200/70 bg-white/80 backdrop-blur-xl sm:sticky sm:top-0"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-3">
        {/* Brand + who/where */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-600/25">
            <Coffee className="h-6 w-6" />
            <span className="absolute -top-1 left-3 h-2 w-0.5 animate-steam rounded-full bg-amber-300/80" />
            <span className="absolute -top-1.5 left-5 h-2.5 w-0.5 animate-steam rounded-full bg-amber-300/80 [animation-delay:0.6s]" />
          </div>
          <div className="min-w-0">
            <h1 className="flex min-w-0 items-baseline gap-1.5 text-lg font-black tracking-tight text-stone-900 sm:text-xl">
              TeaMate{" "}
              <span className="hidden truncate text-sm font-semibold text-stone-400 md:inline">
                {profile?.displayName}
              </span>
            </h1>
            <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1.5">
              {profile && <RolePill role={profile.role} />}
              {depts.length > 1 && onDeptChange ? (
                <DeptSwitcher
                  depts={depts}
                  value={dept?.id ?? ""}
                  onChange={onDeptChange}
                />
              ) : (
                <DeptBadge dept={dept} />
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ConnectionPill status={status} />
          {onShare && (
            <button
              type="button"
              onClick={onShare}
              aria-label={T.share.en}
              className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-700 shadow-sm transition hover:border-amber-300 hover:text-amber-700"
            >
              <QrCode className="h-4 w-4" />
              <span className="hidden sm:inline">
                <Bi t={T.share} inline subClassName="hidden xl:inline" />
              </span>
            </button>
          )}
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label={T.signOut.en}
              title={T.signOut.en}
              className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">
                <Bi t={T.signOut} inline subClassName="hidden xl:inline" />
              </span>
            </button>
          )}
        </div>

        {/* Session · language · clock */}
        <div className="flex w-full flex-wrap items-center gap-2">
          {showSessions && (
            <div
              className="grid w-full grid-cols-2 gap-1 rounded-2xl bg-stone-100 p-1 sm:w-auto"
              role="radiogroup"
              aria-label="Tea session"
            >
              {Object.values(SESSIONS).map((s) => {
                const Icon = s.icon;
                const active = session === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSessionChange(s.id)}
                    className={cx(
                      "relative flex min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition sm:px-4",
                      active
                        ? "bg-white text-stone-900 shadow-sm"
                        : "text-stone-500 hover:text-stone-800",
                    )}
                  >
                    <Icon
                      className={cx(
                        "h-4 w-4 shrink-0",
                        active && "text-amber-600",
                      )}
                    />
                    <Bi t={s} className="items-start text-left leading-tight" />
                    {activeSession === s.id && (
                      <span
                        className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-500"
                        title={T.now.en}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <LanguageSwitcher lang={lang} onChange={onLangChange} />

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-amber-200/70 bg-amber-50/60 px-3 py-2 text-xs font-semibold text-stone-600 sm:ml-auto">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-amber-600" />
              {formatDateLabel(now, locale)}
            </span>
            <span className="flex items-center gap-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              {formatClock(now, locale)}
            </span>
            {showSessions && (
              <>
                <span className="hidden h-3 w-px bg-amber-200 sm:block" />
                <CutoffText session={session} now={now} />
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
