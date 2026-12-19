import { Flame, PartyPopper, User, UserPlus } from "lucide-react";
import Bi from "./Bi.jsx";
import { T, TONES } from "../lib/constants.js";
import { iconFor } from "../lib/menu.js";
import { sub, tr, useLang, plural } from "../lib/i18n.js";

/** "Make 14× Milk Tea (Normal)" style batches (summed quantities) plus drink and snack totals, pending orders only. */
export default function BatchSummary({ summary }) {
  const lang = useLang();
  const { batches, drinkTotals, snackTotals, pendingCount, pendingCups, pendingStaffCups, pendingGuestCups } = summary;

  return (
    <section className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm shadow-stone-900/5">
      <div className="flex items-center gap-3 bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-4 text-stone-950">
        <Flame className="h-6 w-6 shrink-0" />
        <h2 className="min-w-0 flex-1 text-lg font-black">
          <Bi t={T.batchSummary} subClassName="opacity-80" />
        </h2>
        <span className="flex flex-col items-end leading-none">
          <span className="text-4xl font-black tabular-nums">{pendingCups}</span>
          <span className="text-[11px] font-extrabold">{tr(T.statCups, lang)}</span>
        </span>
      </div>

      {pendingCups > 0 && (
        <p
          className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-amber-200 bg-amber-50 px-5 py-2 text-sm font-extrabold text-stone-800"
          data-testid="cup-split"
        >
          <span>
            {tr(T.totalOrders, lang)}: <span className="tabular-nums">{pendingCups}</span> {tr(pendingCups === 1 ? T.cup : T.cups, lang)}
          </span>
          <span className="flex items-center gap-1 text-stone-600">
            <User className="h-4 w-4 text-amber-700" />
            <span className="tabular-nums">{pendingStaffCups}</span> {tr(T.staffLabel, lang)}
          </span>
          <span className="flex items-center gap-1 text-violet-800">
            <UserPlus className="h-4 w-4" />
            <span className="tabular-nums">{pendingGuestCups}</span> {tr(T.guestsLabel, lang)}
          </span>
        </p>
      )}

      {pendingCount === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-10 text-center text-stone-500">
          <PartyPopper className="h-10 w-10 text-emerald-500" />
          <p className="text-xl font-extrabold text-stone-800">
            <Bi t={T.allServed} className="items-center" />
          </p>
        </div>
      ) : (
        <>
          {/* Drink totals */}
          {drinkTotals.length > 0 && (
            <div className="grid grid-cols-3 gap-px border-b border-stone-100 bg-stone-100 sm:grid-cols-4">
              {drinkTotals.map((d) => {
                const Icon = iconFor(d.icon);
                return (
                  <div key={d.id} className={`flex min-w-0 flex-col items-center gap-1 bg-white px-1 py-3 ${d.count ? "" : "opacity-35"}`}>
                    <Icon className="h-5 w-5 text-stone-500" />
                    <span className="text-3xl font-black tabular-nums text-stone-900">{d.count}</span>
                    <span className="line-clamp-2 w-full break-words px-1 text-center text-[11px] font-bold leading-tight text-stone-500" title={tr(d.label, lang)}>
                      {tr(d.label, lang)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Batches */}
          <ul className="divide-y divide-stone-100">
            {batches.map((b) => {
              const tone = TONES[b.drinkSnap.tone] ?? TONES.amber;
              const Icon = iconFor(b.drinkSnap.icon);
              const secondary = [sub(b.drinkSnap, lang), b.sugarSnap && sub(b.sugarSnap, lang)].filter(Boolean).join(" · ");
              return (
                <li key={b.key} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                  <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-3xl font-black tabular-nums ${tone.solid}`}>
                    {b.count}×
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-xl font-black leading-tight text-stone-900">
                      <Icon className="h-5 w-5 shrink-0 text-stone-400" />
                      <span className="min-w-0 break-words">{tr(b.drinkSnap, lang)}</span>
                    </p>
                    {b.sugarSnap && <p className="text-base font-bold text-amber-700">{tr(b.sugarSnap, lang)}</p>}
                    {secondary && <p className="text-sm font-medium text-stone-500">{secondary}</p>}
                    {(b.extras.length > 0 || b.notes > 0) && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {b.extras.map((x) => (
                          <span key={x.id} className="rounded-lg bg-stone-900 px-2 py-0.5 text-xs font-bold text-amber-50">
                            {x.count}× {tr(x.label, lang)}
                          </span>
                        ))}
                        {b.notes > 0 && (
                          <span className="rounded-lg bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">
                            {b.notes} {tr(T.notes, lang)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Snacks */}
          {snackTotals.length > 0 && (
            <div className="border-t border-stone-100 bg-orange-50/50 px-4 py-4 sm:px-5">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-orange-800">
                <Bi t={T.snacks} inline />
              </p>
              <div className="flex flex-wrap gap-2">
                {snackTotals.map((s) => {
                  const Icon = iconFor(s.icon, "cookie");
                  return (
                    <span
                      key={s.id}
                      className="flex max-w-full items-center gap-2 rounded-2xl border border-orange-200 bg-white px-3 py-2 text-base font-extrabold text-stone-900"
                    >
                      <Icon className="h-5 w-5 shrink-0 text-orange-600" />
                      <span className="tabular-nums text-orange-700">{s.count}×</span>
                      <Bi t={s.label} inline />
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
