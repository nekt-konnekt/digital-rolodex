"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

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
  return <main className="auth-screen modern-auth-screen"><form className="auth-card modern-auth-card" onSubmit={submit}>
    <h1>Choose a new<br /><em>password.</em></h1>
    {error && <div className="auth-error" role="alert">{error}</div>}
    {done ? <p role="status">Your password has been changed.</p> : <>
      <label>New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
      <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
    </>}
    <div className="auth-switch"><Link href={done ? "/auth/sign-in" : "/auth/forgot-password"}>{done ? "Sign in" : "Request a new link"}</Link></div>
  </form></main>;
}
