import { useEffect } from "react";
import { CircleCheck, TriangleAlert, Info, X } from "lucide-react";
import Bi from "./Bi.jsx";

const STYLES = {
  success: { box: "bg-emerald-600 text-white", icon: CircleCheck },
  error: { box: "bg-red-600 text-white", icon: TriangleAlert },
  info: { box: "bg-stone-900 text-amber-50", icon: Info },
};

/** One toast at a time; a new `toast` object (new `id`) replaces the current one. */
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, toast.type === "error" ? 6000 : 3500);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const { box, icon: Icon } = STYLES[toast.type] ?? STYLES.info;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        className={`pointer-events-auto flex w-full max-w-md animate-pop-in items-start gap-3 rounded-2xl px-4 py-3 shadow-2xl shadow-stone-950/25 ${box}`}
      >
        <Icon className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="min-w-0 flex-1 text-sm font-semibold">
          <Bi t={toast} />
          {toast.detail && <p className="mt-1 text-xs font-normal opacity-90">{toast.detail}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="Dismiss" className="rounded-full p-0.5 opacity-80 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
