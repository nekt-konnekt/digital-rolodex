"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, ContactRound, QrCode, ScanLine, Check, Sparkles } from "lucide-react";

type Goal = "digitise" | "share" | "organise";
type ProfileData = { displayName: string; headline: string; company: string; publicEmail: string; publicPhone: string };

const goalOptions: { id: Goal; title: string; description: string; icon: typeof ScanLine }[] = [
  { id: "digitise", title: "Digitise paper cards", description: "Turn the business cards you collect into useful digital contacts.", icon: ScanLine },
  { id: "share", title: "Create my digital card", description: "Have one personal profile you can share with anyone.", icon: QrCode },
  { id: "organise", title: "Organise my contacts", description: "Build a searchable home for the people I meet.", icon: ContactRound },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [profile, setProfile] = useState<ProfileData>({ displayName: "", headline: "", company: "", publicEmail: "", publicPhone: "" });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/onboarding", { cache: "no-store" });
        if (response.status === 401) { router.replace("/auth/sign-in"); return; }
        if (!response.ok) throw new Error("We couldn't load your setup. Please try again.");
        const data = await response.json();
        if (cancelled) return;
        if (data.completed) { router.replace("/app"); return; }
        setGoal(data.goal ?? null);
        setProfile({
          displayName: data.displayName ?? "",
          headline: data.profile?.headline ?? "",
          company: data.profile?.company ?? "",
          publicEmail: data.profile?.publicEmail ?? "",
          publicPhone: data.profile?.publicPhone ?? "",
        });
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [router]);

  async function finish(openContact = true) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, ...profile }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We couldn't save your setup.");
      const returnTo = localStorage.getItem("introdex_after_onboarding");
      localStorage.removeItem("introdex_after_onboarding");
      const destination = returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : (openContact ? "/app?action=add-contact" : "/app");
      router.replace(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  if (loading) return <main className="onboarding-screen"><div className="onboarding-wrap"><p>Preparing your Introdex…</p></div></main>;

  return (
    <main className="onboarding-screen">
      <div className="onboarding-wrap">
        <header className="onboarding-top">
          <Link href="/" className="onboarding-brand"><span className="brand-mark"><ContactRound size={20} /></span><b>introdex<span>.</span></b></Link>
          <button className="onboarding-skip" type="button" onClick={() => finish(false)} disabled={busy}>Skip for now</button>
        </header>
        <div className="onboarding-progress" aria-label={`Step ${step} of 3`}>
          {[1, 2, 3].map(item => <span key={item} className={item <= step ? "done" : ""} />)}
        </div>
        <section className="onboarding-step">
          {step === 1 && <>
            <div className="onboarding-kicker">LET'S MAKE IT YOURS · 01 / 03</div>
            <h1>What brings you<br /><em>to Introdex?</em></h1>
            <p className="onboarding-lede">Choose what you want to get out of your Introdex first. We’ll shape your starting point around it.</p>
            <div className="onboarding-options">
              {goalOptions.map(option => {
                const Icon = option.icon;
                return <button type="button" key={option.id} className={`onboarding-option ${goal === option.id ? "selected" : ""}`} aria-pressed={goal === option.id} onClick={() => setGoal(option.id)}>
                  <span className="onboarding-option-icon"><Icon size={20} /></span><strong>{option.title}</strong><small>{option.description}</small>
                </button>;
              })}
            </div>
          </>}
          {step === 2 && <>
            <div className="onboarding-kicker">YOUR DIGITAL IDENTITY · 02 / 03</div>
            <h1>Give your profile<br /><em>a little context.</em></h1>
            <p className="onboarding-lede">Add the details people should associate with you. These are optional and can be changed later.</p>
            <div className="onboarding-fields">
              <label className="full">Your name<input value={profile.displayName} onChange={e => setProfile(v => ({ ...v, displayName: e.target.value }))} placeholder="Your full name" autoComplete="name" /></label>
              <label>Your role or headline<input value={profile.headline} onChange={e => setProfile(v => ({ ...v, headline: e.target.value }))} placeholder="e.g. Product designer" /></label>
              <label>Company or organisation<input value={profile.company} onChange={e => setProfile(v => ({ ...v, company: e.target.value }))} placeholder="Where you work" /></label>
              <label>Email to share<input type="email" value={profile.publicEmail} onChange={e => setProfile(v => ({ ...v, publicEmail: e.target.value }))} placeholder="name@example.com" autoComplete="email" /></label>
              <label>Phone to share<input type="tel" value={profile.publicPhone} onChange={e => setProfile(v => ({ ...v, publicPhone: e.target.value }))} placeholder="+234…" autoComplete="tel" /><small>Start with your country code. Numbers you save that begin with 0 will use it.</small></label>
            </div>
            <p className="onboarding-note">Your public contact details are only for the digital identity you choose to publish. You can leave these blank for now.</p>
          </>}
          {step === 3 && <>
            <div className="onboarding-kicker">YOUR FIRST CONNECTION · 03 / 03</div>
            <h1>Let's make your<br /><em>Introdex useful.</em></h1>
            <p className="onboarding-lede">Your account is ready. The best way to start is to save one person you want to remember. Add the details yourself, or scan a card from your workspace.</p>
            <div className="onboarding-first-action">
              <span className="onboarding-option-icon"><Camera size={21} /></span>
              <div><strong>Start with your first contact</strong><small>Save a name, company and contact details in your personal Introdex.</small></div>
              <Check size={19} />
            </div>
            <p className="onboarding-note">Card scanning (beta) and your shareable digital identity are in your workspace.</p>
          </>}
          {error && <div className="onboarding-error" role="alert">{error}</div>}
          <div className="onboarding-actions">
            {step > 1 ? <button type="button" className="onboarding-back" onClick={() => setStep(v => v - 1)}><ArrowLeft size={14} /> Back</button> : <span />}
            {step < 3 ? <button type="button" className="onboarding-next" disabled={step === 1 && !goal} onClick={() => setStep(v => v + 1)}>Continue <ArrowRight size={15} /></button> : <button type="button" className="onboarding-next" onClick={() => finish(true)} disabled={busy}>{busy ? "Setting up…" : "Add my first contact"} <ArrowRight size={15} /></button>}
          </div>
        </section>
      </div>
    </main>
  );
}
