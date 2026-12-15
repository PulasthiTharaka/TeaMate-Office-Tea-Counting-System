import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import TabSwitcher from "./components/TabSwitcher.jsx";
import OrderView from "./components/OrderView.jsx";
import KitchenView from "./components/KitchenView.jsx";
import ShareModal from "./components/ShareModal.jsx";
import Toast from "./components/Toast.jsx";
import { useNow } from "./hooks/useNow.js";
import { useSessionOrders } from "./hooks/useSessionOrders.js";
import { useTeaReady } from "./hooks/useTeaReady.js";
import { useMenu } from "./hooks/useMenu.js";
import { getActiveSession, localDateKey } from "./lib/time.js";
import { LANG_KEY, forgetName, loadJSON, loadRecentNames, rememberName, saveJSON } from "./lib/storage.js";
import { DEFAULT_LANG, LANG_IDS, LangContext } from "./lib/i18n.js";
import { isServed } from "./lib/orders.js";
import { unlockAudio } from "./lib/chime.js";

const tabFromHash = () => (window.location.hash === "#kitchen" ? "kitchen" : "order");
const loadLang = () => {
  const saved = loadJSON(LANG_KEY, DEFAULT_LANG);
  return LANG_IDS.includes(saved) ? saved : DEFAULT_LANG;
};

export default function App() {
  const now = useNow(5000);
  const today = localDateKey(new Date(now));
  const activeSession = getActiveSession(new Date(now));

  // A manual session choice only lasts for the day it was made, so the app
  // always comes back to the active session the next morning.
  const [manualSession, setManualSession] = useState(null);
  const session = manualSession?.date === today ? manualSession.session : activeSession;

  const [lang, setLang] = useState(loadLang);
  const [tab, setTab] = useState(tabFromHash);
  const [names, setNames] = useState(loadRecentNames);
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const menu = useMenu();
  const { orders, meta, status } = useSessionOrders(today, session);
  const teaReady = useTeaReady(meta, now);
  const pendingCount = orders.filter((o) => !isServed(o)).length;

  useEffect(() => {
    document.documentElement.lang = lang === "all" ? "en" : lang;
  }, [lang]);

  // #kitchen in the URL opens the kitchen view directly (bookmark it on the pantry tablet).
  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Browsers block audio until the first interaction; unlock it so the chime can play later.
  useEffect(() => {
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  const changeLang = (next) => {
    setLang(next);
    saveJSON(LANG_KEY, next);
  };

  const changeTab = (next) => {
    setTab(next);
    const hash = next === "kitchen" ? "#kitchen" : "";
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
  };

  const changeSession = (next) => setManualSession(next === activeSession ? null : { date: today, session: next });

  const showToast = useCallback((t) => setToast({ ...t, id: Date.now() }), []);
  const hideToast = useCallback(() => setToast(null), []);

  return (
    <LangContext.Provider value={lang}>
      <div className="min-h-screen overflow-x-clip">
        <Header
          now={now}
          session={session}
          activeSession={activeSession}
          onSessionChange={changeSession}
          status={status}
          onShare={() => setShareOpen(true)}
          lang={lang}
          onLangChange={changeLang}
        />

        <main className={`mx-auto space-y-5 px-4 pb-16 pt-5 ${tab === "kitchen" ? "max-w-7xl" : "max-w-2xl"}`}>
          <TabSwitcher tab={tab} onChange={changeTab} pendingCount={pendingCount} />

          {status.state === "error" && (
            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
              {status.error}
            </p>
          )}

          {tab === "order" ? (
            <OrderView
              date={today}
              session={session}
              now={now}
              orders={orders}
              menu={menu}
              teaReady={teaReady}
              names={names}
              onRememberName={(n) => setNames((prev) => rememberName(prev, n))}
              onForgetName={(n) => setNames((prev) => forgetName(prev, n))}
              onToast={showToast}
            />
          ) : (
            <KitchenView
              date={today}
              session={session}
              now={now}
              orders={orders}
              menu={menu}
              readyAt={teaReady.readyAt}
              onToast={showToast}
            />
          )}
        </main>

        <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} />
        <Toast toast={toast} onClose={hideToast} />
      </div>
    </LangContext.Provider>
  );
}
