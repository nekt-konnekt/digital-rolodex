import Link from "next/link";
import { ScanLine, ContactRound, QrCode, BellRing, Check, Mail, Phone, Download, WifiOff, ShieldCheck } from "lucide-react";

const people = [
  { i: "AO", n: "Adaeze Okonkwo", r: "Founder, Aster Labs" },
  { i: "JM", n: "James Mensah", r: "Product Lead, Northstar" },
  { i: "FK", n: "Fatima Kone", r: "Investor, Kora Capital" },
];

const features = [
  { icon: ScanLine, t: "Scan a card in seconds", d: "Point your camera at a business card. Name, role, company, email and phone are filled in for you to check and save." },
  { icon: BellRing, t: "Follow up on time", d: "Set a reminder on any contact so a good conversation does not go cold." },
  { icon: WifiOff, t: "Works when the network doesn't", d: "Install it on your phone and read your contacts offline, at the venue or on the road." },
  { icon: QrCode, t: "Share your own card", d: "A QR code and a link to your profile. People save you to their phone without installing anything." },
];

export default function LandingPage() {
  return (
    <main className="ixp ixp-land">
      <header className="ixp-nav">
        <Link href="/" className="ixp-brand"><span className="ixp-mark"><ContactRound size={18} /></span><b>Introdex</b></Link>
        <div className="ixp-nav-actions">
          <Link href="/auth/sign-in" className="ixp-link">Sign in</Link>
          <Link href="/auth/sign-up" className="ixp-pill">Get started</Link>
        </div>
      </header>

      <section className="ixp-hero">
        <div className="ixp-hero-copy">
          <h1>The contact book for people you meet in person.</h1>
          <p>Scan business cards, keep notes on who you met and where, and follow up before the moment passes. Built for your phone.</p>
          <div className="ixp-cta-row">
            <Link href="/auth/sign-up" className="ixp-cta">Create a free account</Link>
            <Link href="/auth/sign-in" className="ixp-cta ghost">Sign in</Link>
          </div>
          <p className="ixp-fine"><ShieldCheck size={15} /> Your contacts are private to your account. Card scanning is in beta, so check each field before saving.</p>
        </div>

        <div className="ixp-phone" aria-label="Preview of the Introdex contact list">
          <div className="ixp-phone-bar"><span className="ixp-mark sm"><ContactRound size={13} /></span><b>Introdex</b></div>
          <div className="ixp-phone-search">Search people, companies</div>
          {people.map(p => (
            <div className="ixp-phone-row" key={p.i}>
              <span className="ixp-av">{p.i}</span>
              <div><b>{p.n}</b><small>{p.r}</small></div>
            </div>
          ))}
          <div className="ixp-phone-due"><BellRing size={14} /> Follow up with James today</div>
          <div className="ixp-phone-tabs"><span>Contacts</span><span className="scan"><ScanLine size={18} /></span><span>Follow-ups</span></div>
        </div>
      </section>

      <section className="ixp-features">
        <h2>Everything you need after the handshake</h2>
        <div className="ixp-grid">
          {features.map(f => (
            <article key={f.t}>
              <span className="ixp-ico"><f.icon size={20} /></span>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ixp-share">
        <div>
          <h2>Your profile, on their phone</h2>
          <p>Share a link or QR code. Anyone can open your profile in a browser, call or email you, and save your details or download your vCard. They do not need an account.</p>
          <ul>
            <li><Check size={16} /> You choose what appears</li>
            <li><Check size={16} /> Save to contacts in one tap</li>
            <li><Check size={16} /> Import your existing contacts from a vCard or CSV</li>
          </ul>
        </div>
        <div className="ixp-profile" aria-hidden="true">
          <span className="ixp-av lg">TO</span>
          <b>Tomori Olakunle</b>
          <small>Founder, Omniverse Solutions</small>
          <div className="ixp-profile-actions"><span><Mail size={14} /> Email</span><span><Phone size={14} /> Call</span></div>
          <div className="ixp-profile-save"><Download size={15} /> Save contact</div>
        </div>
      </section>

      <section className="ixp-final">
        <h2>Start your Introdex</h2>
        <p>It takes a minute to set up and it is free.</p>
        <Link href="/auth/sign-up" className="ixp-cta">Create a free account</Link>
      </section>

      <footer className="ixp-foot">
        <span>© 2026 Introdex</span>
        <nav><Link href="/auth/sign-in">Sign in</Link><Link href="/privacy">Privacy</Link></nav>
      </footer>
    </main>
  );
}
