"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await authClient.requestPasswordReset({ email: email.trim().toLowerCase(), redirectTo: `${window.location.origin}/auth/reset-password` });
      if (result.error) setError(result.error.message || "Could not send the reset link.");
      // Same message whether or not the account exists.
      else setMessage("If an account exists for that email, a reset link is on its way.");
    } catch { setError("We couldn't reach Introdex. Try again."); }
    finally { setBusy(false); }
  }
  return <main className="auth-screen modern-auth-screen"><form className="auth-card modern-auth-card" onSubmit={submit}>
    <h1>Reset your<br /><em>password.</em></h1>
    <p>Enter your account email and we will send you a link.</p>
    {error && <div className="auth-error" role="alert">{error}</div>}
    {message && <p role="status">{message}</p>}
    <label>Email address<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
    <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
    <div className="auth-switch"><Link href="/auth/sign-in">Back to sign in</Link></div>
  </form></main>;
}
