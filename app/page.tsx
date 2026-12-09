import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";

const contacts = [
  {
    name: "Adaeze Okonkwo",
    role: "Founder, Aster Labs",
    context: "Met at Lagos Tech Week",
    meta: "Follow up tomorrow",
    tag: "Founder",
  },
  {
    name: "James Mensah",
    role: "Product Lead, Northstar",
    context: "Client introduction, Accra",
    meta: "Added 2 Dec",
    tag: "Product",
  },
  {
    name: "Fatima Kone",
    role: "Investor, Kora Capital",
    context: "Demo day, Abuja",
    meta: "Added 28 Nov",
    tag: "Investor",
  },
  {
    name: "Chidi Eze",
    role: "Operations Manager, SwiftHaul",
    context: "Supplier visit, Ikeja",
    meta: "Added 21 Nov",
    tag: "Operations",
  },
  {
    name: "Mariam Bello",
    role: "Brand Consultant, Studio Bello",
    context: "Conference panel, Lagos",
    meta: "Added 14 Nov",
    tag: "Creative",
  },
];

function Logo() {
  return (
    <Link href="/" className="ix-logo" aria-label="Introdex home">
      <span className="ix-logo-mark" aria-hidden="true">
        I
      </span>
      Introdex
    </Link>
  );
}

export default function LandingPage() {
  return (
    <main className="ix">
      <header className="ix-header">
        <Logo />
        <nav className="ix-nav" aria-label="On this page">
          <a href="#capture">Capture</a>
          <a href="#organise">Organise</a>
          <a href="#identity">Digital identity</a>
          <a href="#privacy">Privacy</a>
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
          <p className="ix-eyebrow">A professional contact register</p>
          <h1>Keep every professional contact in order.</h1>
          <p className="ix-lede">
            Introdex is a private register for the people you meet through
            work. Capture a business card, record where you met and what was
            discussed, and find the right person when it is time to follow
            up.
          </p>
          <div className="ix-hero-actions">
            <Link href="/auth/sign-up" className="ix-btn">
              Create your account
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a href="#capture" className="ix-text-link">
              How it works
            </a>
          </div>
          <ul className="ix-hero-points">
            <li>Private by default</li>
            <li>Searchable by name, company or role</li>
            <li>No app needed to receive your details</li>
          </ul>
        </div>

        <figure
          className="ix-register-wrap"
          aria-label="Illustration of the Introdex contact register"
        >
          <div className="ix-register" aria-hidden="true">
            <div className="ix-register-head">
              <span className="ix-register-title">Contacts</span>
              <span className="ix-register-add">Add contact</span>
            </div>
            <div className="ix-register-search">
              <Search size={15} />
              <span>Search people, companies, roles</span>
            </div>
            <div className="ix-register-filters">
              <span className="is-active">All contacts</span>
              <span>Founder</span>
              <span>Investor</span>
              <span>Operations</span>
            </div>
            <ul className="ix-register-list">
              {contacts.map((contact) => (
                <li key={contact.name}>
                  <div className="ix-register-person">
                    <strong>{contact.name}</strong>
                    <span>{contact.role}</span>
                    <small>{contact.context}</small>
                  </div>
                  <div className="ix-register-meta">
                    <span className="ix-register-tag">{contact.tag}</span>
                    <small>{contact.meta}</small>
                  </div>
                </li>
              ))}
            </ul>
            <div className="ix-register-foot">
              <span>1 follow-up due</span>
              <span>Export CSV · vCard</span>
            </div>
          </div>
          <figcaption>Example records, shown for illustration.</figcaption>
        </figure>
      </section>

      <section className="ix-section" id="capture">
        <div className="ix-section-head">
          <p className="ix-section-label">
            <span>01</span> Capture
          </p>
          <h2>Capture the card. Keep the context.</h2>
          <p>
            A business card holds a name and a number. It does not hold where
            you met, who introduced you, or what you promised to send.
            Introdex records both.
          </p>
        </div>
        <dl className="ix-deflist">
          <div>
            <dt>Scan or photograph the card</dt>
            <dd>
              Text is read in your browser. The photo is uploaded only if
              you choose to keep it with the contact.
            </dd>
          </div>
          <div>
            <dt>Review before saving</dt>
            <dd>
              Name, job title, company, phone numbers, email and location —
              checked by you, field by field, before anything is saved.
            </dd>
          </div>
          <div>
            <dt>Record the meeting</dt>
            <dd>
              Add where you met and a private note on the conversation,
              while it is still fresh.
            </dd>
          </div>
        </dl>
        <p className="ix-note">
          Card scanning is in beta. Check the extracted fields before you
          save.
        </p>
      </section>

      <section className="ix-section" id="organise">
        <div className="ix-section-head">
          <p className="ix-section-label">
            <span>02</span> Organise and follow up
          </p>
          <h2>A register you can actually search.</h2>
          <p>
            Contacts are only useful if you can find them again. Introdex
            keeps every record structured, categorised and tied to the
            meeting it came from.
          </p>
        </div>
        <dl className="ix-deflist">
          <div>
            <dt>Search everything</dt>
            <dd>
              Find a person by name, company, role, location, or a word in
              your private note about them.
            </dd>
          </div>
          <div>
            <dt>Categories that fit your work</dt>
            <dd>
              Founder, investor, product, operations, creative — filter the
              register to the people relevant to the task at hand.
            </dd>
          </div>
          <div>
            <dt>Follow-up reminders</dt>
            <dd>
              Set a date against any contact. Due follow-ups surface at the
              top of your register until you deal with them.
            </dd>
          </div>
          <div>
            <dt>Import and export</dt>
            <dd>
              Bring contacts in from vCard or CSV. Take them out the same
              way, whenever you want. Your data is not locked in.
            </dd>
          </div>
        </dl>
      </section>

      <section className="ix-identity" id="identity">
        <div className="ix-identity-inner">
          <div className="ix-section-head">
            <p className="ix-section-label ix-section-label-light">
              <span>03</span> Digital identity
            </p>
            <h2>Share your details. No app on the other side.</h2>
            <p>
              Publish a profile page with the details you choose to share.
              Send the link, or let someone scan your QR code. It opens in
              any phone browser, and they can save your contact directly.
            </p>
            <ul className="ix-plain-list ix-plain-list-light">
              <li>Opens in any browser — nothing to install</li>
              <li>Save contact straight to the phone</li>
              <li>You decide which details are public</li>
            </ul>
            <Link href="/auth/sign-up" className="ix-btn ix-btn-light">
              Create your profile
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <figure
            className="ix-profile-wrap"
            aria-label="Illustration of an Introdex public profile"
          >
            <div className="ix-profile" aria-hidden="true">
              <p className="ix-profile-kicker">Introdex profile</p>
              <strong className="ix-profile-name">Tomori Olakunle</strong>
              <span className="ix-profile-role">
                Product builder, Omniverse Solutions
              </span>
              <dl className="ix-profile-rows">
                <div>
                  <dt>Location</dt>
                  <dd>Lagos, Nigeria</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>Shared on profile</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>Shared on profile</dd>
                </div>
              </dl>
              <span className="ix-profile-link">
                try-introdex.vercel.app/u/your-name
              </span>
              <span className="ix-profile-save">Save contact</span>
            </div>
          </figure>
        </div>
      </section>

      <section className="ix-section ix-privacy" id="privacy">
        <div className="ix-section-head">
          <p className="ix-section-label">
            <span>04</span> Privacy and control
          </p>
          <h2>Your network is your business.</h2>
        </div>
        <div className="ix-columns">
          <div>
            <h3>Private notes stay private</h3>
            <p>
              Notes, meeting context and reminders are visible only to you.
              They never appear on your public profile.
            </p>
          </div>
          <div>
            <h3>You choose what is public</h3>
            <p>
              Your profile shows only the details you publish. Unpublish it
              at any time and the link stops working.
            </p>
          </div>
          <div>
            <h3>Leave with your data</h3>
            <p>
              Export every contact to CSV or vCard, or delete your account
              and its data entirely.
            </p>
          </div>
        </div>
        <p className="ix-audience">
          Built for founders and operators, consultants and freelancers,
          and anyone whose work depends on the people they meet.
        </p>
      </section>

      <section className="ix-final">
        <h2>Start keeping proper records of the people you meet.</h2>
        <Link href="/auth/sign-up" className="ix-btn">
          Create your account
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <footer className="ix-footer">
        <Logo />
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
