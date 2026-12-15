import { BellRing, X } from "lucide-react";
import Bi from "./Bi.jsx";
import { T } from "../lib/constants.js";
import { LOCALES, useLang } from "../lib/i18n.js";
import { formatClock } from "../lib/time.js";

export default function TeaReadyBanner({ readyAt, onDismiss }) {
  const lang = useLang();
  return (
    <div
      role="alert"
      className="relative animate-slide-down overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 p-4 sm:p-5 text-stone-950 shadow-xl shadow-amber-500/30"
    >
      <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
      <div className="relative flex items-center gap-3 sm:gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/90 sm:h-14 sm:w-14 text-amber-600 shadow-md">
          <BellRing className="h-8 w-8 animate-wiggle" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-black leading-tight">
            <Bi t={T.teaReadyTitle} subClassName="text-[0.7em] font-bold opacity-90" />
          </p>
          <p className="mt-1.5 text-sm font-semibold text-stone-900/80">
            <Bi t={T.teaReadyBody} />
          </p>
          <p className="mt-1 text-xs font-bold uppercase tracking-wide text-stone-900/60">
            ☕ {formatClock(readyAt, LOCALES[lang])}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="self-start rounded-full bg-white/30 p-1.5 transition hover:bg-white/60"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
