import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in · Gilded Pages" },
      { name: "description", content: "Sign in to your Gilded Pages reading journal." },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" },
    ],
  }),
  component: LoginPage,
});

type Mode = "signin" | "signup";

/* Shapes traced from the gildedpages logo (styles live in src/styles.css as pw-gb-*). */
const BODY_LEFT = "M0.0000 0.0750C0.0000 0.0300 0.0150 0.0120 0.0450 0.0080C0.1600 -0.0020 0.3000 0.0000 0.4600 0.0220C0.6600 0.0500 0.8600 0.0760 1.0000 0.0920L1.0000 1.0000C0.8000 0.9900 0.6000 0.9650 0.4200 0.9530C0.2500 0.9430 0.1000 0.9370 0.0000 0.9350Z";
const BODY_RIGHT = "M1.0000 0.0750C1.0000 0.0300 0.9850 0.0120 0.9550 0.0080C0.8400 -0.0020 0.7000 0.0000 0.5400 0.0220C0.3400 0.0500 0.1400 0.0760 0.0000 0.0920L0.0000 1.0000C0.2000 0.9900 0.4000 0.9650 0.5800 0.9530C0.7500 0.9430 0.9000 0.9370 1.0000 0.9350Z";
const INSET_LEFT = "M0.9677 0.9753C0.9012 0.9704 0.8346 0.9663 0.7681 0.9607C0.6619 0.9516 0.5560 0.9392 0.4496 0.9310C0.3778 0.9254 0.3058 0.9225 0.2339 0.9192C0.1681 0.9163 0.1021 0.9154 0.0363 0.9125C0.0336 0.9123 0.0313 0.9108 0.0287 0.9100C0.0282 0.6267 0.0264 0.3433 0.0272 0.0600C0.0273 0.0543 0.0291 0.0487 0.0313 0.0433C0.0328 0.0397 0.0360 0.0367 0.0384 0.0333C0.0457 0.0315 0.0528 0.0286 0.0605 0.0279C0.0839 0.0256 0.1075 0.0247 0.1310 0.0242C0.1667 0.0235 0.2023 0.0231 0.2379 0.0242C0.2763 0.0254 0.3148 0.0265 0.3528 0.0310C0.5594 0.0556 0.7651 0.0848 0.9713 0.1117C0.9718 0.3961 0.9725 0.6806 0.9728 0.9650C0.9728 0.9672 0.9724 0.9694 0.9722 0.9717C0.9707 0.9729 0.9692 0.9741 0.9677 0.9753Z";
const INSET_RIGHT = "M0.0278 0.9717C0.0276 0.9694 0.0272 0.9672 0.0272 0.9650C0.0275 0.6806 0.0282 0.3961 0.0287 0.1117C0.2349 0.0848 0.4406 0.0556 0.6472 0.0310C0.6852 0.0265 0.7237 0.0254 0.7621 0.0242C0.7977 0.0231 0.8333 0.0235 0.8690 0.0242C0.8925 0.0247 0.9161 0.0256 0.9395 0.0279C0.9472 0.0286 0.9543 0.0315 0.9616 0.0333C0.9640 0.0367 0.9672 0.0397 0.9687 0.0433C0.9709 0.0487 0.9727 0.0543 0.9728 0.0600C0.9736 0.3433 0.9718 0.6267 0.9713 0.9100C0.9687 0.9108 0.9664 0.9123 0.9637 0.9125C0.8979 0.9154 0.8319 0.9163 0.7661 0.9192C0.6942 0.9225 0.6222 0.9254 0.5504 0.9310C0.4440 0.9392 0.3381 0.9516 0.2319 0.9607C0.1654 0.9663 0.0988 0.9704 0.0323 0.9753C0.0308 0.9741 0.0293 0.9729 0.0278 0.9717Z";
const STACK = "M36.0 101.0C36.0 74.0 43.4 63.2 58.3 60.8C115.4 54.8 184.8 56.0 264.2 69.2C363.4 86.0 462.6 101.6 532.0 111.2L532.0 656.0C432.8 650.0 333.6 635.0 244.3 627.8C160.0 621.8 85.6 618.2 36.0 617.0Z";
const STAR = "M315.00 164.28C314.08 164.19 313.15 164.09 312.23 164.00C311.70 163.33 310.80 162.84 310.64 162.00C309.51 156.06 309.47 149.95 308.41 144.00C307.34 137.94 305.97 131.92 304.26 126.00C303.27 122.56 301.79 119.28 300.36 116.00C299.46 113.94 298.41 111.94 297.28 110.00C296.45 108.60 295.58 107.20 294.49 106.00C292.48 103.79 290.25 101.79 288.00 99.83C287.08 99.03 286.06 98.33 285.00 97.73C282.39 96.27 279.78 94.78 277.00 93.68C272.09 91.73 267.11 89.94 262.00 88.60C256.42 87.13 250.67 86.39 245.00 85.29C244.45 84.52 243.90 83.76 243.35 83.00C243.47 82.33 243.59 81.67 243.71 81.00C244.47 80.53 245.14 79.85 246.00 79.59C246.96 79.30 248.02 79.59 249.00 79.40C254.02 78.47 259.08 77.60 264.00 76.23C268.76 74.91 273.46 73.29 278.00 71.35C281.15 70.00 284.17 68.33 287.00 66.39C289.24 64.86 291.20 62.93 293.12 61.00C294.32 59.79 295.38 58.43 296.32 57.00C297.36 55.41 298.25 53.72 299.05 52.00C300.59 48.71 302.11 45.41 303.35 42.00C304.55 38.73 305.51 35.37 306.37 32.00C307.21 28.70 307.91 25.36 308.46 22.00C308.67 20.68 308.43 19.32 308.63 18.00C309.08 14.98 310.00 12.03 310.40 9.00C310.66 7.02 310.18 4.96 310.59 3.00C310.82 1.88 311.70 1.00 312.26 0.00C312.84 -0.15 313.40 -0.46 314.00 -0.46C314.52 -0.46 314.99 -0.15 315.49 0.00C315.80 0.67 316.31 1.27 316.42 2.00C317.37 7.97 317.77 14.02 318.65 20.00C319.20 23.69 319.90 27.36 320.70 31.00C321.23 33.36 321.92 35.69 322.65 38.00C323.60 41.03 324.42 44.12 325.75 47.00C327.55 50.95 329.45 54.91 332.00 58.43C333.92 61.08 336.46 63.24 339.00 65.31C340.82 66.80 342.86 68.06 345.00 69.04C350.22 71.43 355.58 73.50 361.00 75.39C363.60 76.30 366.30 76.89 369.00 77.43C373.31 78.30 377.73 78.57 382.00 79.60C382.75 79.78 383.23 80.53 383.85 81.00C384.03 81.67 384.21 82.33 384.39 83.00C383.92 83.72 383.46 84.44 383.00 85.17C377.00 86.31 370.97 87.31 365.00 88.61C362.63 89.13 360.30 89.84 358.00 90.62C355.29 91.54 352.61 92.54 350.00 93.71C347.27 94.93 344.60 96.31 342.00 97.80C340.59 98.61 339.23 99.54 338.00 100.60C336.43 101.95 334.98 103.44 333.61 105.00C332.52 106.25 331.50 107.57 330.65 109.00C329.13 111.58 327.70 114.24 326.53 117.00C325.01 120.58 323.64 124.25 322.61 128.00C320.98 133.93 319.64 139.95 318.57 146.00C317.92 149.63 317.94 153.35 317.45 157.00C317.18 159.02 316.93 161.07 316.28 163.00C316.09 163.57 315.43 163.85 315.00 164.28Z";
const ARC_A = "M518.0 97.2Q508.0 94.2 498.0 91.2Q488.0 88.1 478.0 85.0Q468.0 81.9 458.0 78.8Q448.0 75.7 438.0 72.6Q428.0 69.4 418.0 66.3Q408.0 63.1 398.0 59.9";
const ARC_B = "M514.0 86.7Q505.0 83.8 496.0 80.9Q487.0 78.0 478.0 75.0Q469.0 72.1 460.0 69.1Q451.0 66.2 442.0 63.2Q433.0 60.2 424.0 57.2";
const SPRIG_STEM = "M14 88C18 62 26 38 42 6";
const SPRIG_LEAVES = "M16.6 74.1C9.7 74.0 6.5 66.9 7.0 62.6C11.3 62.9 17.7 67.3 16.6 74.1ZM16.6 74.1C18.4 67.5 26.0 66.1 30.1 67.6C28.7 71.7 22.9 76.8 16.6 74.1ZM19.6 61.8C13.4 61.4 11.0 54.8 11.7 51.0C15.5 51.5 21.1 55.7 19.6 61.8ZM19.6 61.8C21.5 55.9 28.4 55.1 32.0 56.7C30.6 60.3 25.2 64.6 19.6 61.8ZM23.5 49.2C18.0 48.6 16.2 42.8 17.0 39.4C20.5 39.9 25.2 43.9 23.5 49.2ZM23.5 49.2C25.4 44.0 31.6 43.7 34.6 45.4C33.3 48.6 28.3 52.1 23.5 49.2ZM28.3 36.3C23.4 35.6 22.2 30.4 23.1 27.5C26.2 28.0 30.1 31.7 28.3 36.3ZM28.3 36.3C30.2 31.7 35.5 31.7 38.1 33.4C36.8 36.2 32.3 39.1 28.3 36.3ZM34.1 22.6C29.9 21.9 29.1 17.4 30.1 15.0C32.7 15.5 35.9 18.7 34.1 22.6ZM34.1 22.6C35.8 18.6 40.3 18.9 42.5 20.5C41.3 22.9 37.4 25.2 34.1 22.6ZM42.0 6.0C39.8 0.6 44.3 -4.5 47.8 -5.6C49.0 -2.1 47.7 4.5 42.0 6.0Z";

/* The turning page is built from thin strips hinged together, so it can bend like paper. */
const STRIPS = 8;
const SLICE = 496 / STRIPS;

/* The book is drawn at this size and scaled down to fit the screen. */
const BOOK_W = 1064;
const BOOK_H = 715;

function Hinge({ i, front, back }: { i: number; front: ReactNode; back: ReactNode }) {
  return (
    <div className="pw-gb-hinge" style={{ left: i === 0 ? 0 : SLICE, width: SLICE + 2 }}>
      <div className="pw-gb-sface pw-gb-sfront"><div className="pw-gb-slice" style={{ left: -i * SLICE }}>{front}</div></div>
      <div className="pw-gb-sface pw-gb-sback"><div className="pw-gb-slice" style={{ left: -(STRIPS - 1 - i) * SLICE }}>{back}</div></div>
      {i < STRIPS - 1 && <Hinge i={i + 1} front={front} back={back} />}
    </div>
  );
}

function useBookScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () => {
      const fit = Math.min((window.innerWidth - 24) / BOOK_W, (window.innerHeight - 64) / BOOK_H);
      setScale(Math.max(0.4, Math.min(1, fit)));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return scale;
}

/* ---------- small icons ---------- */
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const IconBook = () => (<svg viewBox="0 0 24 24" {...stroke}><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" /><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" /><path d="M5 8h3M5 11.5h3M16 8h3M16 11.5h3" /></svg>);
const IconCalendar = () => (<svg viewBox="0 0 24 24" {...stroke}><rect x="3" y="4.5" width="18" height="17" rx="2.5" /><path d="M16 2.5v4M8 2.5v4M3 10h18" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" strokeWidth="2.4" /></svg>);
const IconPencil = () => (<svg viewBox="0 0 24 24" {...stroke}><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" /><path d="M15 5l4 4" /></svg>);
const IconMail = () => (<svg viewBox="0 0 24 24" {...stroke}><rect x="2.5" y="4.5" width="19" height="15" rx="2.5" /><path d="m3 7 9 6 9-6" /></svg>);
const IconLock = () => (<svg viewBox="0 0 24 24" {...stroke}><rect x="4" y="10.5" width="16" height="10.5" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>);
const IconEye = ({ off }: { off?: boolean }) => (<svg viewBox="0 0 24 24" {...stroke}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{off && <path d="M3.5 3.5l17 17" />}</svg>);
const IconSparkle = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.2 8.3 8.3 2.2-8.3 2.2L12 22.5l-2.2-8.3L1.5 12l8.3-2.2z" fill="currentColor" /></svg>);
const GoogleG = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

/* ---------- ornaments ---------- */
const Sprig = ({ className }: { className?: string }) => (
  <svg className={`pw-gb-sprig ${className ?? ""}`} viewBox="0 0 60 90" aria-hidden="true">
    <path d={SPRIG_STEM} fill="none" stroke="url(#pw-gb-gold)" strokeWidth="1.4" strokeLinecap="round" />
    <path d={SPRIG_LEAVES} fill="url(#pw-gb-gold)" fillOpacity="0.9" />
  </svg>
);
const FaceShape = ({ side }: { side: "l" | "r" }) => {
  const d = side === "l" ? BODY_LEFT : BODY_RIGHT;
  return (
    <svg className="pw-gb-shape" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="url(#pw-gb-paper)" />
      <path d={d} fill={`url(#pw-gb-spine-${side})`} />
      <path className="pw-gb-turnshade" d={d} fill={`url(#pw-gb-turn-${side})`} />
    </svg>
  );
};
const PageEdge = ({ side, inset }: { side: "l" | "r"; inset?: boolean }) => (
  <svg className="pw-gb-edge" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
    <path d={side === "l" ? BODY_LEFT : BODY_RIGHT} fill="none" stroke="url(#pw-gb-gold-line)" strokeWidth="4.5" vectorEffect="non-scaling-stroke" />
    {inset && <path d={side === "l" ? INSET_LEFT : INSET_RIGHT} fill="none" stroke="#d9b45e" strokeOpacity="0.8" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />}
  </svg>
);

function LoginPage() {
  const { user, loading, configured, signInWithPassword, signUp, signInWithGoogle, sendPasswordReset } = useAuth();
  const navigate = useNavigate();
  const scale = useBookScale();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [turning, setTurning] = useState(false);
  const turnTimer = useRef<number | undefined>(undefined);

  // Already signed in? Go to the journal.
  useEffect(() => {
    if (!loading && user) void navigate({ to: "/" });
  }, [loading, user, navigate]);

  const flipped = mode === "signup";

  function switchTo(next: Mode) {
    setMode(next);
    setError(null);
    setNotice(null);
    setTurning(true); // the page is swapped for a bendable copy while it turns
    window.clearTimeout(turnTimer.current);
    turnTimer.current = window.setTimeout(() => setTurning(false), 1700);
  }

  async function onSubmit(event: FormEvent, kind: Mode) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    if (kind === "signin") {
      const message = await signInWithPassword(email.trim(), password);
      if (message) setError(message);
    } else {
      const result = await signUp(email.trim(), password);
      if (result.error) setError(result.error);
      else if (result.needsConfirmation) setNotice("Almost done! Check your email and click the link to confirm your account.");
    }
    setBusy(false);
  }

  async function onGoogle() {
    setError(null);
    const message = await signInWithGoogle();
    if (message) setError(message);
  }

  async function onForgot() {
    setError(null);
    setNotice(null);
    if (!email.trim()) { setError("Type your email above first, then click “Forgot password”."); return; }
    const message = await sendPasswordReset(email.trim());
    if (message) {
      setNotice(null);
      setError(message);
    } else {
      setError(null);
      setNotice("If that email has an account, a reset link is on its way. Check your inbox and spam folder.");
    }
  }

  const renderForm = (kind: Mode, corner: "l" | "r") => (
    <div className="pw-auth-card pw-gb-card">
      <Sprig className={`pw-gb-sprig-top pw-gb-sprig-${corner}`} />
      <div className="pw-gb-brand">
        <img src="/logo.png" alt="" width={40} height={40} />
        <div>
          <strong>GildedPages</strong>
          <small><i />YOUR READING UNIVERSE<i /></small>
        </div>
      </div>
      <h2 className="pw-gb-heading">{kind === "signin" ? "Welcome back" : "Start your journal"}</h2>
      <p className="pw-auth-sub">{kind === "signin" ? "Sign in to open your reading journal." : "Create an account to keep your books, notes and quotes safe."}</p>

      {!configured && <p className="pw-auth-error">Sign-in isn't set up yet. Add your Supabase keys to the <code>.env</code> file and restart.</p>}

      <button type="button" className="pw-auth-google" onClick={() => void onGoogle()} disabled={!configured}>
        <GoogleG />Continue with Google
      </button>
      <div className="pw-auth-divider"><span>or use your email</span></div>

      <form onSubmit={(event) => void onSubmit(event, kind)}>
        <label>Email
          <span className="pw-gb-field">
            <IconMail />
            <input type="email" required autoComplete="email" placeholder="Enter your email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </span>
        </label>
        <label>Password
          <span className="pw-gb-field">
            <IconLock />
            <input type={showPw ? "text" : "password"} required minLength={6} autoComplete={kind === "signin" ? "current-password" : "new-password"} placeholder={kind === "signin" ? "Enter your password" : "Create a password"} value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="button" className="pw-gb-eye" onClick={() => setShowPw((value) => !value)} aria-label={showPw ? "Hide password" : "Show password"}><IconEye off={showPw} /></button>
          </span>
        </label>
        {error && <p className="pw-auth-error" role="alert">{error}</p>}
        {notice && <p className="pw-auth-notice" role="status">{notice}</p>}
        <button type="submit" className="pw-auth-button" disabled={busy || !configured}>
          {busy ? "One moment…" : kind === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <div className="pw-auth-links">
        <button type="button" onClick={() => switchTo(kind === "signin" ? "signup" : "signin")}>
          {kind === "signin" ? "New here? Create an account" : "Have an account? Sign in"}
        </button>
        {kind === "signin" && <button type="button" onClick={() => void onForgot()}>Forgot password?</button>}
      </div>
    </div>
  );

  const returningInfo = (
    <div className="pw-gb-info">
      <p className="pw-gb-eyebrow"><span>Welcome back, reader</span></p>
      <h2>Your <em>shelf</em> is right where you left it.</h2>
      <div className="pw-gb-rule"><span /><IconSparkle /><span /></div>
      <p className="pw-gb-lead">Pick up your current book, keep your streak alive, and add to the lines you&rsquo;ve collected.</p>
      <ul className="pw-gb-icons">
        <li><IconBook />Your books, shelves and progress</li>
        <li><IconCalendar />Your streaks and reading goals</li>
        <li><IconPencil />Your notes and favorite quotes</li>
      </ul>
    </div>
  );

  const newInfo = (
    <div className="pw-gb-info">
      <p className="pw-gb-eyebrow pw-gb-eyebrow-flip"><span>New here?</span></p>
      <h2>A quiet place for the <em>books</em> you love.</h2>
      <div className="pw-gb-rule"><span /><IconSparkle /><span /></div>
      <p className="pw-gb-lead">GildedPages is a personal reading journal. Track what you read and the stories that stayed with you.</p>
      <ul className="pw-gb-sparks">
        <li><IconSparkle />Build shelves and a wishlist</li>
        <li><IconSparkle />Log reading sessions and streaks</li>
        <li><IconSparkle />Save quotes, notes and reviews</li>
        <li><IconSparkle />Set yearly and monthly goals</li>
      </ul>
    </div>
  );

  return (
    <div className="pw-auth">
      {/* Shapes that cut the pages out like the logo (nothing visible here) */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="pw-gb-clip-l" clipPathUnits="objectBoundingBox"><path d={BODY_LEFT} /></clipPath>
          <clipPath id="pw-gb-clip-r" clipPathUnits="objectBoundingBox"><path d={BODY_RIGHT} /></clipPath>
          <linearGradient id="pw-gb-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3cf74" />
            <stop offset="0.5" stopColor="#d9a94a" />
            <stop offset="1" stopColor="#b98a35" />
          </linearGradient>
          <linearGradient id="pw-gb-paper" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#fdf6e1" />
            <stop offset="0.6" stopColor="#f8ecc9" />
            <stop offset="1" stopColor="#f2e0b0" />
          </linearGradient>
          <linearGradient id="pw-gb-spine-r" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.1" />
            <stop offset="0.14" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pw-gb-spine-l" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.1" />
            <stop offset="0.14" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pw-gb-turn-r" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.16" />
            <stop offset="0.8" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pw-gb-turn-l" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.16" />
            <stop offset="0.8" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pw-gb-gold-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c99a3f" />
            <stop offset="0.5" stopColor="#f0cb70" />
            <stop offset="1" stopColor="#c99a3f" />
          </linearGradient>
        </defs>
      </svg>

      <div className="pw-gb-wrap">
        {/* Desktop: the open book */}
        <div className="pw-gb-fit" style={{ width: BOOK_W * scale, height: BOOK_H * scale }}>
          <div className={`pw-gb ${flipped ? "pw-gb-flipped" : ""} ${turning ? "pw-gb-turning" : ""}`} style={{ zoom: scale }}>
            {/* stacked page edges and the ribbon, behind the pages */}
            <svg className="pw-gb-stack" viewBox="0 0 1064 715" preserveAspectRatio="none" aria-hidden="true">
              {[{ x: -16, y: 13, f: "#d6b362" }, { x: -11, y: 9, f: "#e9d49b" }, { x: -6, y: 5, f: "#f6e9c2" }].map((o) => (
                <path key={o.x} d={STACK} transform={`translate(${o.x} ${o.y})`} fill={o.f} stroke="#b98a2e" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              ))}
              <g transform="translate(1064 0) scale(-1 1)">
                {[{ x: -16, y: 13, f: "#d6b362" }, { x: -11, y: 9, f: "#e9d49b" }, { x: -6, y: 5, f: "#f6e9c2" }].map((o) => (
                  <path key={o.x} d={STACK} transform={`translate(${o.x} ${o.y})`} fill={o.f} stroke="#b98a2e" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                ))}
              </g>
              <path d="M409 622H431V708L420 695L409 708Z" fill="url(#pw-gb-gold)" stroke="#a97a2a" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
            </svg>

            <section className="pw-gb-page pw-gb-left pw-gb-dark">{returningInfo}<PageEdge side="l" inset /></section>
            <section className="pw-gb-page pw-gb-right pw-gb-dark">{newInfo}<PageEdge side="r" inset /></section>

            <div className="pw-gb-lift">
              <div className="pw-gb-leaf">
                {turning ? (
                  <div className="pw-gb-bend" aria-hidden="true">
                    <Hinge
                      i={0}
                      front={<div className="pw-gb-face pw-gb-front pw-gb-light"><FaceShape side="r" />{renderForm("signin", "r")}<PageEdge side="r" /></div>}
                      back={<div className="pw-gb-face pw-gb-back pw-gb-light"><FaceShape side="l" />{renderForm("signup", "l")}<PageEdge side="l" /></div>}
                    />
                  </div>
                ) : (
                  <>
                    <div className={`pw-gb-face pw-gb-front pw-gb-light ${flipped ? "pw-gb-hide" : "pw-gb-show"}`}><FaceShape side="r" />{renderForm("signin", "r")}<PageEdge side="r" /></div>
                    <div className={`pw-gb-face pw-gb-back pw-gb-light ${flipped ? "pw-gb-show" : "pw-gb-hide"}`}><FaceShape side="l" />{renderForm("signup", "l")}<PageEdge side="l" /></div>
                  </>
                )}
              </div>
            </div>

            <svg className="pw-gb-star" viewBox="0 0 1064 130" aria-hidden="true">
              <g transform="translate(532 90) scale(0.4) translate(-314 -165)"><path d={STAR} fill="url(#pw-gb-gold)" /></g>
              <path d={ARC_A} fill="none" stroke="url(#pw-gb-gold-line)" strokeWidth="2" strokeLinecap="round" />
              <path d={ARC_B} fill="none" stroke="url(#pw-gb-gold-line)" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
              <g transform="translate(1064 0) scale(-1 1)">
                <path d={ARC_A} fill="none" stroke="url(#pw-gb-gold-line)" strokeWidth="2" strokeLinecap="round" />
                <path d={ARC_B} fill="none" stroke="url(#pw-gb-gold-line)" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
              </g>
            </svg>
          </div>
        </div>

        {/* Phones: a short intro and one form, no flipping */}
        <div className="pw-gb-mobile">
          <div className="pw-gb-mobile-info pw-gb-dark">{mode === "signin" ? returningInfo : newInfo}</div>
          <div className="pw-gb-mobile-form pw-gb-light">{renderForm(mode, "r")}</div>
        </div>

        <p className="pw-gb-legal">
          We only use your email and name to sign you in and save your own reading data. &nbsp;·&nbsp;{" "}
          <a href="/privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}