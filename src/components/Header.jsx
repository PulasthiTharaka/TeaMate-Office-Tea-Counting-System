import { Coffee, QrCode, Wifi, WifiOff, HardDrive, TriangleAlert, Clock, CalendarDays } from "lucide-react";
import Bi from "./Bi.jsx";
import LanguageSwitcher from "./LanguageSwitcher.jsx";
import { SESSIONS, T } from "../lib/constants.js";
import { LOCALES, sub, tr, useLang } from "../lib/i18n.js";
import { cutoffInfo, formatClock, formatDateLabel, formatDuration } from "../lib/time.js";

function ConnectionPill({ status }) {
  const variants = {
    live: { cls: "border-emerald-200 bg-emerald-50 text-emerald-700", icon: Wifi, t: T.live, pulse: true },
    connecting: { cls: "border-stone-200 bg-stone-50 text-stone-500", icon: Wifi, t: T.connecting },
    offline: { cls: "border-amber-200 bg-amber-50 text-amber-800", icon: WifiOff, t: T.offline },
    error: { cls: "border-red-200 bg-red-50 text-red-700", icon: TriangleAlert, t: T.syncError },
    local: { cls: "border-stone-200 bg-stone-50 text-stone-600", icon: HardDrive, t: T.localOnly },
  };
  const v = variants[status.state] ?? variants.connecting;
  const Icon = v.icon;
  const title =
    status.state === "local"
      ? "Firebase isn't configured — orders are saved on this device only. See README."
      : status.error ?? undefined;

  return (
    <span title={title} className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold ${v.cls}`}>
      {v.pulse ? (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
      ) : (
        <Icon className="h-3.5 w-3.5" />
      )}
      <span className="sr-only md:not-sr-only">
        <Bi t={v.t} inline subClassName="hidden lg:inline" />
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
        {tr(T.closesIn, lang)} <b className="tabular-nums text-amber-700">{formatDuration(info.msLeft)}</b>
        <span className="opacity-70">
          {" "}
          · {tr(T.until1pm, lang)}
          {secondary && ` · ${secondary}`}
        </span>
      </span>
    );
  }
  const t = info.state === "closed" ? T.closedAt1pm : info.state === "upcoming" ? T.opensAt1pm : T.openAllDay;
  return <Bi t={t} inline />;
}

export default function Header({ now, session, activeSession, onSessionChange, status, onShare, lang, onLangChange }) {
  const locale = LOCALES[lang];

  return (
    <header className="relative z-30 border-b border-stone-200/80 bg-white/85 backdrop-blur-md sm:sticky sm:top-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3">
        {/* Brand */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-600/25">
            <Coffee className="h-6 w-6" />
            <span className="absolute -top-1 left-3 h-2 w-0.5 animate-steam rounded-full bg-amber-300/80" />
            <span className="absolute -top-1.5 left-5 h-2.5 w-0.5 animate-steam rounded-full bg-amber-300/80 [animation-delay:0.6s]" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-black tracking-tight text-stone-900 sm:text-xl">
              TeaMate <span className="hidden font-semibold text-stone-400 sm:inline">· OfficeMate</span>
            </h1>
            <p className="hidden truncate text-xs font-medium text-stone-500 sm:block" title={[T.appTagline.en, T.appTagline.si, T.appTagline.ta].join(" · ")}>
              <Bi t={T.appTagline} inline />
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ConnectionPill status={status} />
          <button
            type="button"
            onClick={onShare}
            aria-label={T.share.en}
            className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-700 shadow-sm transition hover:border-amber-300 hover:text-amber-700"
          >
            <QrCode className="h-4 w-4" />
            <span className="hidden sm:inline">
              <Bi t={T.share} inline subClassName="hidden lg:inline" />
            </span>
          </button>
        </div>

        {/* Session · language · clock */}
        <div className="flex w-full flex-wrap items-center gap-2">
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
                  className={`relative flex min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition sm:px-4 ${
                    active ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-amber-600" : ""}`} />
                  <Bi t={s} className="items-start text-left leading-tight" />
                  {activeSession === s.id && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-500" title={T.now.en} />
                  )}
                </button>
              );
            })}
          </div>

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
            <span className="hidden h-3 w-px bg-amber-200 sm:block" />
            <CutoffText session={session} now={now} />
          </div>
        </div>
      </div>
    </header>
  );
}
