import { useCallback, useEffect, useMemo, useState } from "react";
import { LogOut, ShieldAlert } from "lucide-react";
import Header from "./components/Header.jsx";
import AuthScreen, { BLOCK_NOTICES } from "./components/AuthScreen.jsx";
import StaffView from "./components/StaffView.jsx";
import KitchenView from "./components/KitchenView.jsx";
import AdminView from "./components/AdminView.jsx";
import ShareModal from "./components/ShareModal.jsx";
import Toast from "./components/Toast.jsx";
import Bi from "./components/Bi.jsx";
import { Button, Card, Loading } from "./components/ui.jsx";
import { useNow } from "./hooks/useNow.js";
import { useTeaReady } from "./hooks/useTeaReady.js";
import { useAuth, useConnection, useDepartments, useMenu, useSessionMeta, useSetup } from "./hooks/useData.js";
import { getActiveSession, localDateKey } from "./lib/time.js";
import { ACTIVE_DEPT_KEY, LANG_KEY, loadJSON, saveJSON } from "./lib/storage.js";
import { DEFAULT_LANG, LANG_IDS, LangContext } from "./lib/i18n.js";
import { unlockAudio } from "./lib/chime.js";
import { T } from "./lib/constants.js";
import { accessBlock, deptLink, deptsFor } from "./lib/users.js";
import { signOut } from "./services/authService.js";

const loadLang = () => {
  const saved = loadJSON(LANG_KEY, DEFAULT_LANG);
  return LANG_IDS.includes(saved) ? saved : DEFAULT_LANG;
};

/** ?dept=it-dept: the department invite link / QR code. */
const inviteFromUrl = () => new URLSearchParams(window.location.search).get("dept") || null;

function Notice({ t, onSignOut }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md items-center px-4">
      <Card className="w-full p-6 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
        <p className="mt-3 text-lg font-black text-stone-900">
          <Bi t={t} className="items-center" />
        </p>
        <Button variant="ghost" icon={LogOut} onClick={onSignOut} className="mt-5">
          <Bi t={T.signOut} inline />
        </Button>
      </Card>
    </div>
  );
}

export default function App() {
  const now = useNow(5000);
  const today = localDateKey(new Date(now));
  const activeSession = getActiveSession(new Date(now));

  // A manual session choice only lasts for the day it was made.
  const [manualSession, setManualSession] = useState(null);
  const session = manualSession?.date === today ? manualSession.session : activeSession;

  const [lang, setLang] = useState(loadLang);
  const [inviteDeptId, setInviteDeptId] = useState(inviteFromUrl);
  const [activeDeptId, setActiveDeptId] = useState(() => loadJSON(ACTIVE_DEPT_KEY, null));
  const [shareOpen, setShareOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState(null);
  const [toast, setToast] = useState(null);

  const setup = useSetup();
  const auth = useAuth();
  const departments = useDepartments();
  const status = useConnection();
  const profile = auth.status === "signedIn" ? auth.profile : null;

  // The department this screen works in: staff have one; tea makers pick among theirs.
  const myDepts = useMemo(() => (profile ? deptsFor(profile, departments ?? []) : []), [profile, departments]);
  const dept = profile && profile.role !== "admin" ? myDepts.find((d) => d.id === activeDeptId) ?? myDepts[0] ?? null : null;

  const menu = useMenu(dept?.id);
  const meta = useSessionMeta(dept?.id, today, session);
  const teaReady = useTeaReady(meta, now);

  useEffect(() => {
    document.documentElement.lang = lang === "all" ? "en" : lang;
  }, [lang]);

  // A disabled (or not yet approved) account is signed out at once, wherever it is open,
  // and the sign-in screen explains why. The rules block it on the server regardless.
  useEffect(() => {
    if (auth.status !== "disabled") return;
    const block = accessBlock(auth.profile) ?? "disabled";
    // A tea maker request that was created a moment ago gets "Request sent!" rather than "still waiting".
    const justRequested = block === "pending" && Date.now() - (auth.profile?.createdAt ?? 0) < 60_000;
    setAuthNotice(BLOCK_NOTICES[justRequested ? "requested" : block]);
    signOut().catch(() => {});
  }, [auth.status, auth.profile]);

  // Once signed in, the invite link has done its job (after Sign Out the screen opens on Sign In).
  useEffect(() => {
    if (!profile) return;
    setInviteDeptId(null);
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, [profile]);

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
  const changeDept = (id) => {
    setActiveDeptId(id);
    saveJSON(ACTIVE_DEPT_KEY, id);
  };
  const changeSession = (next) => setManualSession(next === activeSession ? null : { date: today, session: next });
  const showToast = useCallback((t) => setToast({ ...t, id: Date.now() }), []);
  const hideToast = useCallback(() => setToast(null), []);
  const doSignOut = () => {
    setShareOpen(false);
    setAuthNotice(null);
    signOut().catch(() => {});
  };

  let body;
  if (!setup.ready || auth.status === "loading" || (profile && departments === null)) {
    body = <Loading />;
  } else if (auth.status === "signedOut") {
    return (
      <LangContext.Provider value={lang}>
        <AuthScreen
          key={setup.hasAdmin ? "auth" : "setup"}
          setup={!setup.hasAdmin}
          departments={departments}
          inviteDeptId={inviteDeptId}
          lang={lang}
          onLangChange={changeLang}
          notice={authNotice}
        />
        <Toast toast={toast} onClose={hideToast} />
      </LangContext.Provider>
    );
  } else if (auth.status === "disabled") {
    body = <Loading />; // signing out (see the effect above)
  } else if (auth.status === "noProfile" || auth.status === "error") {
    body = <Notice t={auth.error ? { en: auth.error } : T.profileMissing} onSignOut={doSignOut} />;
  } else if (profile.role === "admin") {
    body = <AdminView profile={profile} departments={departments} onToast={showToast} />;
  } else if (!dept) {
    body = <Notice t={T.noDeptAssigned} onSignOut={doSignOut} />;
  } else if (profile.role === "teamaker") {
    body = <KitchenView uid={profile.uid} dept={dept} date={today} session={session} now={now} menu={menu} readyAt={teaReady.readyAt} onToast={showToast} />;
  } else {
    body = <StaffView profile={profile} dept={dept} date={today} session={session} now={now} menu={menu} teaReady={teaReady} onToast={showToast} />;
  }

  const wide = profile?.role === "admin" || profile?.role === "teamaker" || profile?.role === "staff";

  return (
    <LangContext.Provider value={lang}>
      <div className="min-h-screen overflow-x-clip">
        <Header
          profile={profile}
          dept={dept}
          depts={profile?.role === "teamaker" ? myDepts : []}
          onDeptChange={changeDept}
          now={now}
          session={session}
          activeSession={activeSession}
          onSessionChange={changeSession}
          showSessions={Boolean(dept)}
          status={status}
          onShare={dept ? () => setShareOpen(true) : null}
          lang={lang}
          onLangChange={changeLang}
          onSignOut={profile ? doSignOut : null}
        />

        <main className={`mx-auto space-y-5 px-4 pb-16 pt-5 ${wide ? "max-w-7xl" : "max-w-2xl"}`}>
          {status.state === "error" && (
            <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">{status.error}</p>
          )}
          {body}
        </main>

        <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} link={dept ? deptLink(dept.id) : undefined} dept={dept} />
        <Toast toast={toast} onClose={hideToast} />
      </div>
    </LangContext.Provider>
  );
}
