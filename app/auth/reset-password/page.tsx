"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { ContactRound } from "lucide-react";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) { setError("This reset link is invalid or has expired. Request a new one."); return; }
    setBusy(true); setError("");
    try {
      const result = await authClient.resetPassword({ newPassword: password, token });
      if (result.error) setError(result.error.message || "Could not reset your password.");
      else setDone(true);
    } catch { setError("We couldn't reach Introdex. Try again."); }
    finally { setBusy(false); }
  }
  return <main className="ixp ixp-auth"><form className="ixp-card" onSubmit={submit}>
    <Link href="/" className="ixp-brand"><span className="ixp-mark"><ContactRound size={18} /></span><b>Introdex</b></Link>
    <h1>Choose a new password</h1>
    {error && <div className="ixp-error" role="alert">{error}</div>}
    {done ? <p className="ixp-ok" role="status">Your password has been changed.</p> : <>
      <label>New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
      <button className="ixp-submit" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
    </>}
    <div className="ixp-alt"><Link href={done ? "/auth/sign-in" : "/auth/forgot-password"}>{done ? "Sign in" : "Request a new link"}</Link></div>
  </form></main>;
}
