"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { ContactRound, ArrowRight } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.signUp.email({ name: name.trim(), email: email.trim().toLowerCase(), password });
      if (result.error) {
        setError(result.error.message || "Could not create your account.");
        return;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      if (next && next.startsWith("/") && !next.startsWith("//")) localStorage.setItem("introdex_after_onboarding", next);
      router.replace("/auth/onboarding");
      router.refresh();
    } catch {
      setError("We couldn't reach Introdex. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen modern-auth-screen">
      <form className="auth-card modern-auth-card" onSubmit={submit}>
        <Link href="/" className="auth-brand modern-auth-brand">
          <span className="brand-mark"><ContactRound size={20} /></span>
          <b>introdex<span>.</span></b>
        </Link>
        <div className="eyebrow">YOUR NETWORK STARTS HERE</div>
        <h1>Make every<br /><em>connection count.</em></h1>
        <p>Create your personal Introdex and keep the people you meet close.</p>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <label>Your name<input required autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Full name" /></label>
        <label>Email address<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label>Password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
        <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Creating account…" : "Create account"} <ArrowRight size={16} /></button>
        <div className="auth-switch">See how we handle data: <Link href="/privacy">Privacy</Link></div>
        <div className="auth-switch">Already have an account? <Link href="/auth/sign-in">Sign in</Link></div>
        <div className="auth-back-home"><Link href="/">← Back to Introdex</Link></div>
      </form>
    </main>
  );
}
