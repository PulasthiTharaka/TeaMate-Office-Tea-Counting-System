import { useEffect, useId, useState } from "react";
import QRCode from "qrcode";
import { Copy, Check, TriangleAlert, Link } from "lucide-react";
import Modal from "./Modal.jsx";
import Bi from "./Bi.jsx";
import { T } from "../lib/constants.js";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]", "::1"];

function defaultUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

/** QR code + copyable link. `link` defaults to the app itself; departments pass their ?dept= invite link. */
export default function ShareModal({ open, onClose, link, dept }) {
  const titleId = useId();
  const [url, setUrl] = useState(link ?? defaultUrl());

  useEffect(() => {
    if (open) setUrl(link ?? defaultUrl());
  }, [open, link]);
  const [svg, setSvg] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    QRCode.toString(url.trim() || " ", {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#1c1917", light: "#ffffff" },
    })
      .then((out) => alive && setSvg(out))
      .catch(() => alive && setSvg(""));
    return () => {
      alive = false;
    };
  }, [url, open]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  let isLocal = false;
  try {
    isLocal = LOCAL_HOSTS.includes(new URL(url).hostname);
  } catch {
    isLocal = false;
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId}>
      <h2 id={titleId} className="pr-8 text-xl font-black text-stone-900">
        <Bi t={T.shareTitle} />
      </h2>
      {dept && (
        <p className="mt-2 inline-flex max-w-full items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-900 ring-1 ring-amber-200">
          <Bi t={dept.name} inline />
        </p>
      )}
      <p className="mt-1 text-sm text-stone-500">
        <Bi t={T.shareBody} inline />
      </p>

      <div className="mx-auto mt-5 aspect-square w-full max-w-60 rounded-3xl border border-stone-200 bg-white p-3 shadow-inner">
        {svg ? (
          // SVG markup generated locally by the qrcode library from the URL above.
          <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <div className="h-full w-full animate-pulse rounded-2xl bg-stone-100" />
        )}
      </div>

      <label className="mt-5 block text-xs font-bold text-stone-500">
        <Bi t={T.appLink} inline />
        <div className="relative mt-1.5">
          <Link className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border-2 border-stone-200 bg-stone-50 py-2.5 pl-9 pr-3 font-mono text-sm text-stone-800 outline-none focus:border-amber-500 focus:bg-white"
          />
        </div>
      </label>

      {isLocal && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-900">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <Bi t={T.localhostHint} className="gap-1" />
        </p>
      )}

      <button
        type="button"
        onClick={copy}
        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-black transition ${
          copied ? "bg-emerald-600 text-white" : "bg-stone-900 text-amber-50 hover:bg-stone-800"
        }`}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        <Bi t={copied ? T.copied : T.copyLink} inline />
      </button>
    </Modal>
  );
}
