import { useEffect, useRef, useState } from "react";
import { Coffee, AtSign, KeyRound, User, Building2, LogIn, UserPlus, ShieldCheck, Info, ChefHat, Hourglass } from "lucide-react";
import Bi from "./Bi.jsx";
import LanguageSwitcher from "./LanguageSwitcher.jsx";
import { Button, Card, ErrorNote, Field, Select } from "./ui.jsx";
import { T } from "../lib/constants.js";
import { tr, useLang } from "../lib/i18n.js";
import { isValidName } from "../lib/orders.js";
import { PASSWORD_MIN, isValidUsername, normalizeUsername } from "../lib/users.js";
import { AuthError, createAdmin, signIn, signUp } from "../services/authService.js";
import { backendMode } from "../services/backend.js";

const AUTH_ERRORS = {
  "bad-login": T.errBadLogin,
  "username-taken": T.errUsernameTaken,
  "setup-done": T.errAuth,
  disabled: T.accountDisabled,
  pending: T.pendingApproval,
  rejected: T.requestRejected,
};

/** Shown after an account is turned away or signed out because of its status. */
export const BLOCK_NOTICES = {
  disabled: { type: "error", t: T.accountDisabled },
  pending: { type: "info", t: T.pendingApproval },
  rejected: { type: "error", t: T.requestRejected },
  requested: { type: "info", t: T.requestSent },
};

function errorFor(err) {
  if (err instanceof AuthError && AUTH_ERRORS[err.code]) return AUTH_ERRORS[err.code];
  return err?.message || T.errAuth;
}

/**
 * mode "setup": first run, creates the Super Admin.
 * Otherwise Sign In / Sign Up tabs; ?dept=… pre-selects (and shows) the department to join.
 */
export default function AuthScreen({ setup, departments, inviteDeptId, lang, onLangChange, notice: initialNotice = null }) {
  const ui = useLang();
  const openDepts = (departments ?? []).filter((d) => d.active);
  const invited = openDepts.find((d) => d.id === inviteDeptId) ?? null;
  const [mode, setMode] = useState(invited ? "signup" : "signin");
  const isSetup = setup;

  const [username, setUsername] = useState(isSetup ? normalizeUsername(import.meta.env.VITE_ADMIN_USERNAME ?? "admin") : "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fullName, setFullName] = useState(isSetup ? "Super Admin" : "");
  const [deptId, setDeptId] = useState(invited?.id ?? "");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [requestTeaMaker, setRequestTeaMaker] = useState(false);
  const [notice, setNotice] = useState(initialNotice);
  useEffect(() => setNotice(initialNotice), [initialNotice]);

  const creating = isSetup || mode === "signup";

  // In Firebase mode the departments arrive after the first render: apply the invite
  // link then (unless the user has already switched tabs themselves).
  const touched = useRef(false);
  useEffect(() => {
    if (!invited || touched.current) return;
    setMode("signup");
    setDeptId(invited.id);
  }, [invited?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    if (creating) {
      if (!isValidName(fullName)) return setError(T.errFullName);
      if (!isValidUsername(username)) return setError(T.errUsername);
      if (password.length < PASSWORD_MIN) return setError(T.errPassword);
      if (password !== confirm) return setError(T.errPasswordMatch);
      if (!isSetup && !openDepts.some((d) => d.id === deptId)) return setError(T.errDept);
    }
    setBusy(true);
    setNotice(null);
    try {
      if (isSetup) await createAdmin({ username, displayName: fullName, password });
      else if (mode === "signup") {
        const result = await signUp({ username, displayName: fullName, password, deptId, requestTeaMaker });
        if (result === "pending") {
          // The request exists but can't sign in yet: back to Sign In with an explanation.
          touched.current = true;
          setMode("signin");
          setPassword("");
          setConfirm("");
          setRequestTeaMaker(false);
          setNotice(BLOCK_NOTICES.requested);
          setBusy(false);
        }
      } else await signIn(username, password);
      // Success: the auth listener swaps this screen for the app.
    } catch (err) {
      if (err instanceof AuthError && BLOCK_NOTICES[err.code]) setNotice(BLOCK_NOTICES[err.code]);
      else setError(errorFor(err));
      setBusy(false);
    }
  };

  const switchMode = (next) => {
    touched.current = true;
    setMode(next);
    setError(null);
    setPassword("");
    setConfirm("");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-600/25">
            <Coffee className="h-6 w-6" />
          </div>
          <p className="truncate text-lg font-black tracking-tight text-stone-900">
            TeaMate <span className="hidden font-semibold text-stone-400 sm:inline">· OfficeMate</span>
          </p>
        </div>
        <LanguageSwitcher lang={lang} onChange={onLangChange} />
      </div>

      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-4 pb-12 lg:grid-cols-[1fr_440px]">
        {/* Brand panel */}
        <section className="hidden lg:block">
          <p className="text-5xl font-black leading-[1.05] tracking-tight text-stone-900">
            {tr(T.appTagline, ui)}
            <span className="mt-2 block text-2xl font-bold text-amber-700">☕ TeaMate</span>
          </p>
          <ul className="mt-8 space-y-3 text-base font-semibold text-stone-600">
            {[T.roleStaff, T.roleTeaMaker, T.roleAdmin].map((r, i) => (
              <li key={r.en} className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-sm font-black text-amber-700 shadow-sm ring-1 ring-stone-200">
                  {i + 1}
                </span>
                <Bi t={r} inline />
              </li>
            ))}
          </ul>
        </section>

        <Card className="p-5 sm:p-7">
          {isSetup ? (
            <div className="mb-5">
              <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-stone-900 text-amber-300">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <h1 className="text-2xl font-black text-stone-900">
                <Bi t={T.adminSetupTitle} />
              </h1>
              <p className="mt-1 text-sm text-stone-500">
                <Bi t={T.adminSetupBody} />
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-stone-100 p-1" role="tablist">
                {[
                  { id: "signin", t: T.signIn, icon: LogIn },
                  { id: "signup", t: T.signUp, icon: UserPlus },
                ].map(({ id, t, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={mode === id}
                    onClick={() => switchMode(id)}
                    className={`flex min-w-0 items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-sm font-extrabold transition ${
                      mode === id ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <Bi t={t} className="items-start leading-tight" />
                  </button>
                ))}
              </div>
              <h1 className="text-2xl font-black text-stone-900">
                <Bi t={mode === "signin" ? T.signInTitle : T.signUpTitle} />
              </h1>
              <p className="mt-1 text-sm text-stone-500">
                <Bi t={mode === "signin" ? T.signInBody : T.signUpBody} />
              </p>
              {mode === "signup" && invited && (
                <p className="mt-3 flex items-center gap-2 rounded-2xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900 ring-1 ring-amber-200">
                  <Building2 className="h-4 w-4 shrink-0 text-amber-600" />
                  <span className="min-w-0">
                    {tr(T.invitedTo, ui)} <Bi t={invited.name} inline />
                  </span>
                </p>
              )}
            </>
          )}

          {notice && (
            <p
              role="alert"
              className={`mt-4 flex items-start gap-2 rounded-2xl px-3.5 py-3 text-sm font-bold ring-1 ${
                notice.type === "error" ? "bg-red-50 text-red-800 ring-red-200" : "bg-amber-50 text-amber-900 ring-amber-200"
              }`}
            >
              {notice.type === "error" ? <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /> : <Hourglass className="mt-0.5 h-4 w-4 shrink-0" />}
              <Bi t={notice.t} />
            </p>
          )}

          <form onSubmit={submit} noValidate className="mt-5 space-y-3.5">
            {creating && (
              <Field label={T.fullName} icon={User} value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={40} autoComplete="name" />
            )}
            <Field
              label={T.username}
              icon={AtSign}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              hint={creating ? T.usernameHint : null}
              maxLength={24}
            />
            <Field
              label={T.password}
              icon={KeyRound}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={creating ? "new-password" : "current-password"}
            />
            {creating && (
              <Field label={T.confirmPassword} icon={KeyRound} type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            )}
            {mode === "signup" && !isSetup && !invited && (
              openDepts.length ? (
                <Select
                  label={T.department}
                  value={deptId}
                  onChange={setDeptId}
                  placeholder={T.chooseDepartment}
                  options={openDepts.map((d) => ({ value: d.id, label: tr(d.name, ui) }))}
                />
              ) : (
                <p className="flex items-start gap-2 rounded-2xl bg-stone-100 px-3 py-2.5 text-sm font-semibold text-stone-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <Bi t={T.noDepartments} />
                </p>
              )
            )}

            {mode === "signup" && !isSetup && (
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-dashed border-stone-300 p-3">
                <input type="checkbox" checked={requestTeaMaker} onChange={(e) => setRequestTeaMaker(e.target.checked)} className="peer sr-only" />
                <span className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-stone-300 transition peer-checked:bg-amber-500 peer-focus-visible:ring-4 peer-focus-visible:ring-amber-500/25 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
                <ChefHat className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <span className="min-w-0 text-sm">
                  <span className="block font-bold text-stone-800">
                    <Bi t={T.requestTeaMaker} inline />
                  </span>
                  <span className="block text-xs font-medium text-stone-500">
                    <Bi t={T.requestTeaMakerHint} inline />
                  </span>
                </span>
              </label>
            )}

            <ErrorNote error={error} />

            <Button type="submit" variant={creating ? "amber" : "primary"} size="lg" busy={busy} className="w-full" icon={isSetup ? ShieldCheck : creating ? UserPlus : LogIn}>
              <Bi t={isSetup ? T.createAdmin : creating ? T.createAccount : T.signIn} className="items-start leading-tight" />
            </Button>
          </form>

          {!isSetup && (
            <p className="mt-4 text-center text-sm font-semibold text-stone-500">
              {tr(mode === "signin" ? T.noAccount : T.haveAccount, ui)}{" "}
              <button type="button" onClick={() => switchMode(mode === "signin" ? "signup" : "signin")} className="font-extrabold text-amber-700 hover:underline">
                {tr(mode === "signin" ? T.signUp : T.signIn, ui)}
              </button>
            </p>
          )}
          {backendMode === "local" && (
            <p className="mt-4 rounded-xl bg-stone-100 px-3 py-2 text-center text-xs font-semibold text-stone-500">
              <Bi t={T.localOnly} inline /> · localStorage
            </p>
          )}
        </Card>
      </main>
    </div>
  );
}
