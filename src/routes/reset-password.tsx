import { useEffect, useState, type FormEvent } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password · Gilded Pages" },
      { name: "description", content: "Choose a new password for your Gilded Pages reading journal." },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" },
    ],
  }),
  component: ResetPasswordPage,
});

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const IconLock = () => (<svg viewBox="0 0 24 24" {...stroke}><rect x="4" y="10.5" width="16" height="10.5" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>);
const IconEye = ({ off }: { off?: boolean }) => (<svg viewBox="0 0 24 24" {...stroke}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{off && <path d="M3.5 3.5l17 17" />}</svg>);

function ResetPasswordPage() {
  const { user, loading, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  // Give the reset link a moment to sign the person in before deciding it has expired.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setWaited(true), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) { setError("The two passwords don't match."); return; }
    setBusy(true);
    const message = await updatePassword(password);
    setBusy(false);
    if (message) { setError(message); return; }
    setDone(true);
    window.setTimeout(() => void navigate({ to: "/" }), 1800);
  }

  const brand = (
    <div className="pw-gb-brand">
      <img src="/logo.png" alt="" width={40} height={40} />
      <div>
        <strong>GildedPages</strong>
        <small><i />YOUR READING UNIVERSE<i /></small>
      </div>
    </div>
  );

  let body;
  if (loading || (!user && !waited)) {
    body = <p className="pw-rp-loading" role="status">Opening your reset link…</p>;
  } else if (!user) {
    body = (
      <>
        <h2 className="pw-gb-heading">Link expired</h2>
        <p className="pw-auth-sub">This reset link has expired or was already used. Request a new one from the sign-in page.</p>
        <div className="pw-auth-links"><Link to="/login">Back to sign in</Link></div>
      </>
    );
  } else if (done) {
    body = (
      <>
        <h2 className="pw-gb-heading">All set</h2>
        <p className="pw-auth-notice" role="status">Your password was updated. Taking you to your journal…</p>
        <div className="pw-auth-links"><Link to="/">Go to my journal</Link></div>
      </>
    );
  } else {
    body = (
      <>
        <h2 className="pw-gb-heading">Choose a new password</h2>
        <p className="pw-auth-sub">Pick something you&rsquo;ll remember. At least 6 characters.</p>
        <form onSubmit={(event) => void onSubmit(event)}>
          <label>New password
            <span className="pw-gb-field">
              <IconLock />
              <input type={showPw ? "text" : "password"} required minLength={6} autoComplete="new-password" placeholder="Enter a new password" value={password} onChange={(event) => setPassword(event.target.value)} />
              <button type="button" className="pw-gb-eye" onClick={() => setShowPw((value) => !value)} aria-label={showPw ? "Hide password" : "Show password"}><IconEye off={showPw} /></button>
            </span>
          </label>
          <label>Confirm new password
            <span className="pw-gb-field">
              <IconLock />
              <input type={showPw ? "text" : "password"} required minLength={6} autoComplete="new-password" placeholder="Type it again" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
            </span>
          </label>
          {error && <p className="pw-auth-error" role="alert">{error}</p>}
          <button type="submit" className="pw-auth-button" disabled={busy}>{busy ? "One moment…" : "Save new password"}</button>
        </form>
        <div className="pw-auth-links"><Link to="/login">Back to sign in</Link></div>
      </>
    );
  }

  return (
    <div className="pw-auth">
      <div className="pw-rp-card pw-gb-light">
        <div className="pw-auth-card pw-gb-card">
          {brand}
          {body}
        </div>
      </div>
    </div>
  );
}