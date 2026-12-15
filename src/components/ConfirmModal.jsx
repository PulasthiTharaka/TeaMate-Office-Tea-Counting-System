import { useId } from "react";
import { TriangleAlert } from "lucide-react";
import Modal from "./Modal.jsx";
import Bi from "./Bi.jsx";

export default function ConfirmModal({ open, title, body, confirm, cancel, onConfirm, onClose }) {
  const titleId = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} size="max-w-sm">
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600">
        <TriangleAlert className="h-7 w-7" />
      </div>
      <h2 id={titleId} className="text-center text-xl font-extrabold text-stone-900">
        <Bi t={title} className="items-center" />
      </h2>
      {body && (
        <p className="mt-3 text-center text-sm text-stone-600">
          <Bi t={body} className="items-center gap-1" />
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-2xl border-2 border-stone-200 px-3 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
        >
          <Bi t={cancel} className="items-center" />
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-2xl bg-red-600 px-3 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700"
        >
          <Bi t={confirm} className="items-center" />
        </button>
      </div>
    </Modal>
  );
}
