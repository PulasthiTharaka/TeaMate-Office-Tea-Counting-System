import Bi from "./Bi.jsx";

export default function SectionCard({ step, title, aside, children, className = "" }) {
  return (
    <section className={`rounded-3xl border border-stone-200/80 bg-white p-4 shadow-sm shadow-stone-900/5 sm:p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {step != null && (
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-stone-900 text-xs font-black text-amber-300">
              {step}
            </span>
          )}
          <h2 className="text-base font-extrabold text-stone-900">
            <Bi t={title} />
          </h2>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
