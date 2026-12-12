"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { ContactRound, ShieldCheck } from "lucide-react";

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
    <main className="ixp ixp-auth">
      <form className="ixp-card" onSubmit={submit}>
        <Link href="/" className="ixp-brand">
          <span className="ixp-mark"><ContactRound size={18} /></span>
          <b>Introdex</b>
        </Link>
        <h1>Create your account</h1>
        <p>Free. Scan cards, keep contacts, share your profile.</p>
        {error && <div className="ixp-error" role="alert">{error}</div>}
        <label>Your name<input required autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Full name" /></label>
        <label>Email address<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label>Password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
        <button className="ixp-submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
        <p className="ixp-assure"><ShieldCheck size={15} /> Your contacts stay private. Delete your account and data anytime.</p>
        <div className="ixp-alt">See how we handle data: <Link href="/privacy">Privacy</Link></div>
        <div className="ixp-alt">Already have an account? <Link href="/auth/sign-in">Sign in</Link></div>
        <div className="ixp-alt"><Link href="/">Back to Introdex</Link></div>
      </form>
    </main>
  );
}
