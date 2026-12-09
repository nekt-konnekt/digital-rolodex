"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { ContactRound } from "lucide-react";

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
  return <main className="ixp ixp-auth"><form className="ixp-card" onSubmit={submit}>
    <Link href="/" className="ixp-brand"><span className="ixp-mark"><ContactRound size={18} /></span><b>Introdex</b></Link>
    <h1>Reset your password</h1>
    <p>Enter your account email and we will send you a link.</p>
    {error && <div className="ixp-error" role="alert">{error}</div>}
    {message && <p className="ixp-ok" role="status">{message}</p>}
    <label>Email address<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
    <button className="ixp-submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
    <div className="ixp-alt"><Link href="/auth/sign-in">Back to sign in</Link></div>
  </form></main>;
}
