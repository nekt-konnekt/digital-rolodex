"use client";
import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { ContactRound } from "lucide-react";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
      if (result.error) {
        setError(result.error.message || "Could not sign in. Check your details.");
        return;
      }
      const next = searchParams.get("next");
      router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/app");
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
        <h1>Sign in</h1>
        <p>Welcome back. Your contacts are waiting.</p>
        {error && <div className="ixp-error" role="alert">{error}</div>}
        <label>Email address<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label>Password<input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" /></label>
        <div className="ixp-alt"><Link href="/auth/forgot-password">Forgot your password?</Link></div>
        <button className="ixp-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <div className="ixp-alt">New to Introdex? <Link href={searchParams.get("next") ? `/auth/sign-up?next=${encodeURIComponent(searchParams.get("next")!)}` : "/auth/sign-up"}>Create an account</Link></div>
        <div className="ixp-alt"><Link href="/">← Back to Introdex</Link></div>
      </form>
    </main>
  );
}

export default function SignInPage() { return <Suspense fallback={<main className="ixp ixp-auth"><div className="ixp-card">Loading sign in…</div></main>}><SignInForm /></Suspense>; }
