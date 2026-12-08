import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  ContactRound,
  QrCode,
  ScanLine,
  Search,
  ShieldCheck,
} from "lucide-react";

const people = [
  { initials: "AO", name: "Adaeze Okonkwo", role: "Founder, Aster Labs" },
  { initials: "JM", name: "James Mensah", role: "Product Lead, Northstar" },
  { initials: "FK", name: "Fatima Kone", role: "Investor, Kora Capital" },
];

function Logo() {
  return (
    <Link href="/" className="ix-logo" aria-label="Introdex home">
      <span className="ix-logo-mark" aria-hidden="true">
        <ContactRound size={19} />
      </span>
      introdex<span className="ix-logo-dot" aria-hidden="true">.</span>
    </Link>
  );
}

export default function LandingPage() {
  return (
    <main className="ix">
      <header className="ix-header">
        <Logo />
        <nav className="ix-nav" aria-label="On this page">
          <a href="#capture">Card scanner</a>
          <a href="#organise">Your contacts</a>
          <a href="#identity">Digital identity</a>
        </nav>
        <div className="ix-header-actions">
          <Link href="/auth/sign-in" className="ix-login">
            Log in
          </Link>
          <Link href="/auth/sign-up" className="ix-btn ix-btn-small">
            Get started
          </Link>
        </div>
      </header>

      <section className="ix-hero">
        <div className="ix-hero-copy">
          <p className="ix-eyebrow">Your network, in one place</p>
          <h1>From paper cards to people who matter.</h1>
          <p className="ix-lede">
            Snap a business card. Keep the person in your Introdex. Share your
            own details with a QR code or link — no app needed to receive
            them.
          </p>
          <div className="ix-hero-actions">
            <Link href="/auth/sign-up" className="ix-btn">
              Create your Introdex <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href="#capture" className="ix-btn ix-btn-ghost">
              See how it works
            </a>
          </div>
          <p className="ix-trust">
            <ShieldCheck size={18} aria-hidden="true" />
            Your contacts stay yours. You choose what to share.
          </p>
        </div>

        <figure
          className="ix-phone-wrap"
          aria-label="Illustration of the Introdex contact list on a phone"
        >
          <div className="ix-phone" aria-hidden="true">
            <div className="ix-phone-head">
              <span className="ix-phone-brand">introdex.</span>
              <span className="ix-phone-add">+ Add</span>
            </div>
            <p className="ix-phone-title">Your people</p>
            <div className="ix-phone-search">
              <Search size={16} /> Search name, company or role
            </div>
            <p className="ix-phone-label">Recently added</p>
            <ul className="ix-phone-list">
              {people.map((person) => (
                <li key={person.initials}>
                  <span className="ix-avatar">{person.initials}</span>
                  <span className="ix-phone-person">
                    <strong>{person.name}</strong>
                    <small>{person.role}</small>
                  </span>
                </li>
              ))}
            </ul>
            <div className="ix-phone-scan">
              <ScanLine size={18} /> Scan a card
            </div>
          </div>
        </figure>
      </section>

      <section className="ix-section" id="capture">
        <div className="ix-section-copy">
          <p className="ix-step-label">1 · Capture</p>
          <h2>That paper card has a digital future.</h2>
          <p>
            Snap the card, check the details, then save the person to your
            Introdex. No pile of cards. No photo lost in your camera roll.
          </p>
          <p className="ix-note">
            Card scanning is in beta, so check every field before you save.
          </p>
        </div>
        <ol className="ix-steps">
          <li>
            <span className="ix-step-icon" aria-hidden="true">
              <Camera size={20} />
            </span>
            <div>
              <h3>Snap the card</h3>
              <p>Take a photo of the business card with your phone.</p>
            </div>
          </li>
          <li>
            <span className="ix-step-icon" aria-hidden="true">
              <ScanLine size={20} />
            </span>
            <div>
              <h3>Check the details</h3>
              <p>Review the name, role and contact details it found.</p>
            </div>
          </li>
          <li>
            <span className="ix-step-icon" aria-hidden="true">
              <Check size={20} />
            </span>
            <div>
              <h3>Save the person</h3>
              <p>They join your Introdex, ready when you need them.</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="ix-section ix-section-alt" id="organise">
        <div className="ix-section-copy">
          <p className="ix-step-label">2 · Organise</p>
          <h2>Your people. Not lost in your camera roll.</h2>
          <p>
            A searchable home for the people you meet. Keep their details
            together, remember where you met, and find the right person when
            you need them.
          </p>
          <Link href="/auth/sign-up" className="ix-btn">
            Build your contact library{" "}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ul className="ix-checklist">
          <li>
            <Check size={18} aria-hidden="true" />
            Search by name, company or role
          </li>
          <li>
            <Check size={18} aria-hidden="true" />
            Keep useful context with every contact
          </li>
          <li>
            <Check size={18} aria-hidden="true" />
            Your personal network, in your control
          </li>
        </ul>
      </section>

      <section className="ix-identity" id="identity">
        <div className="ix-identity-inner">
          <div className="ix-section-copy">
            <p className="ix-step-label ix-step-label-light">
              3 · Digital identity
            </p>
            <h2>Your details. Their phone. No app required.</h2>
            <p>
              Share your profile with a QR code or a simple link. Anyone can
              open it in their browser and save your contact. They do not
              need Introdex.
            </p>
            <ul className="ix-checklist ix-checklist-light">
              <li>
                <Check size={18} aria-hidden="true" />
                Opens on any phone browser
              </li>
              <li>
                <Check size={18} aria-hidden="true" />
                Save contact directly to phone
              </li>
              <li>
                <Check size={18} aria-hidden="true" />
                You choose what to share
              </li>
            </ul>
            <Link href="/auth/sign-up" className="ix-btn ix-btn-light">
              Create your digital identity{" "}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>

          <figure
            className="ix-profile-wrap"
            aria-label="Illustration of an Introdex digital identity profile with a QR code"
          >
            <div className="ix-profile" aria-hidden="true">
              <span className="ix-profile-avatar">TO</span>
              <strong className="ix-profile-name">Tomori Olakunle</strong>
              <span className="ix-profile-role">
                Product thinker &amp; builder
              </span>
              <span className="ix-profile-qr">
                <QrCode size={84} strokeWidth={1.4} />
              </span>
              <span className="ix-profile-caption">
                Scan to open this profile
              </span>
              <span className="ix-profile-save">Save contact</span>
            </div>
          </figure>
        </div>
      </section>

      <section className="ix-final">
        <h2>Make every introduction one worth keeping.</h2>
        <p>Good connections deserve to be remembered.</p>
        <Link href="/auth/sign-up" className="ix-btn">
          Get started with Introdex{" "}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>

      <footer className="ix-footer">
        <Logo />
        <p>Keep good people close.</p>
        <nav aria-label="Footer">
          <Link href="/auth/sign-in">Log in</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/auth/sign-up">Create account</Link>
        </nav>
        <small>© 2026 Introdex</small>
      </footer>
    </main>
  );
}
