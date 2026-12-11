import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { ScanLine, ContactRound, QrCode, BellRing, Check, Mail, Phone, Download, WifiOff, ShieldCheck, MessageCircle, FileUp, Trash2, Smartphone } from "lucide-react";

const people = [
  { i: "AO", n: "Adaeze Okonkwo", r: "Founder, Aster Labs" },
  { i: "JM", n: "James Mensah", r: "Product Lead, Northstar" },
  { i: "FK", n: "Fatima Kone", r: "Investor, Kora Capital" },
];

const features = [
  { icon: ScanLine, t: "Scan a card in seconds", d: "Point your camera at a business card. Name, role, company, email and phone are filled in for you to check and save." },
  { icon: BellRing, t: "Follow up on time", d: "Set a reminder on any contact so a good conversation does not go cold." },
  { icon: MessageCircle, t: "Reach out in one tap", d: "Call, WhatsApp or email straight from a contact. No copying numbers between apps." },
  { icon: WifiOff, t: "Works when the network doesn't", d: "Install it on your phone and read your contacts offline, at the venue or on the road." },
  { icon: QrCode, t: "Share your own card", d: "A QR code and a link to your profile. People save you to their phone without installing anything." },
  { icon: FileUp, t: "Bring your contacts, keep your data", d: "Import from a vCard or CSV file, and export your contacts whenever you want." },
];

const steps = [
  { t: "Scan the card", d: "Take a photo of the card in your hand. Introdex reads the name, role, company, email and phone." },
  { t: "Note where you met", d: "Add a line about the conversation and the place, while you still remember it." },
  { t: "Follow up", d: "Set a reminder. When it is due, call, WhatsApp or email from the same screen." },
];

const pains = [
  { t: "Cards pile up in a pocket", d: "A week later you cannot say whose card is whose, or where you met." },
  { t: "Numbers get lost in chats", d: "A saved name with no company or context is hard to place when you need it." },
  { t: "The follow-up never happens", d: "Good conversations go cold because nothing reminded you to continue them." },
];

const who = [
  { t: "Founders and sales teams", d: "Keep every lead from a trade show, pitch or client visit with the context to follow up." },
  { t: "Consultants and freelancers", d: "Your work comes from people you meet. Remember each one and keep in touch." },
  { t: "Event and conference regulars", d: "Collect twenty cards in a day and sort them out on the ride home, not next month." },
];

const faqs = [
  { q: "Is Introdex free?", a: "Yes. Creating an account and using Introdex costs nothing today." },
  { q: "Do I need to install an app?", a: "No. Introdex runs in your phone's browser. You can add it to your home screen so it opens like an app and works offline." },
  { q: "How accurate is card scanning?", a: "Scanning is in beta. It reads clear, printed cards well and gets harder cards wrong sometimes. You see every field before you save, so you can correct it in a few seconds." },
  { q: "Who can see my contacts?", a: "Only you. Your contacts stay private to your account. The only thing others can see is your own public profile, and only if you publish it." },
  { q: "Can I bring my existing contacts, or leave?", a: "Yes to both. Import a vCard or CSV file, export your contacts when you want them, and delete your account and data from the app at any time." },
];

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  // Someone who is already signed in came to use Introdex, not to read about it.
  const { data } = await auth.getSession().catch(() => ({ data: null }));
  if (data?.user) redirect("/app");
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
          <h1>Turn every business card into a conversation you follow up on.</h1>
          <p>Introdex is the contact book for people you meet in person. Scan a card, note where you met, and get a reminder to reach out before the moment passes. It works in your phone browser, with nothing to install.</p>
          <div className="ixp-cta-row">
            <Link href="/auth/sign-up" className="ixp-cta">Create a free account</Link>
            <Link href="/auth/sign-in" className="ixp-cta ghost">Sign in</Link>
          </div>
          <ul className="ixp-proof"><li><Check size={15} /> Free to use</li><li><Check size={15} /> Set up in about a minute</li><li><Check size={15} /> Works offline</li></ul>
          <p className="ixp-fine"><ShieldCheck size={15} /> Your contacts are private to your account. Card scanning is in beta, so check each field before saving.</p>
        </div>

        <div className="ixp-shots">
          <div className="ixp-frame"><img src="/shots/contacts.webp" width="412" height="840" alt="The Introdex contact list with a follow-up due" fetchPriority="high" /></div>
          <div className="ixp-frame second"><img src="/shots/contact-detail.webp" width="412" height="840" alt="A contact with call, WhatsApp and email actions and a follow-up reminder" loading="lazy" /></div>
        </div>
      </section>

      <section className="ixp-pain">
        <h2>The handshake is easy. What comes after is where contacts get lost.</h2>
        <div className="ixp-cols">
          {pains.map(x => (<article key={x.t}><h3>{x.t}</h3><p>{x.d}</p></article>))}
        </div>
      </section>

      <section className="ixp-how">
        <h2>From card to follow-up in three steps</h2>
        <ol className="ixp-steps">
          {steps.map((x, i) => (<li key={x.t}><span className="ixp-num">{i + 1}</span><div><h3>{x.t}</h3><p>{x.d}</p></div></li>))}
        </ol>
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

      <section className="ixp-who">
        <h2>Built for people whose work starts with meeting people</h2>
        <div className="ixp-cols">
          {who.map(x => (<article key={x.t}><h3>{x.t}</h3><p>{x.d}</p></article>))}
        </div>
      </section>

      <section className="ixp-trust">
        <h2>Your contacts stay yours</h2>
        <ul>
          <li><ShieldCheck size={20} /><div><b>Private by default</b><p>Nobody else can see your contacts. Your public profile exists only if you publish it.</p></div></li>
          <li><Trash2 size={20} /><div><b>Delete anytime</b><p>Remove your account and all of your data from inside the app.</p></div></li>
          <li><Smartphone size={20} /><div><b>Yours to take with you</b><p>Export your contacts as a file whenever you like.</p></div></li>
        </ul>
        <p className="ixp-fine2">Introdex is operated by Omniverse Solutions. <Link href="/privacy">Read the privacy page</Link>.</p>
      </section>

      <section className="ixp-faq">
        <h2>Questions people ask first</h2>
        {faqs.map(f => (<details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>))}
      </section>

      <section className="ixp-final">
        <h2>Scan your first card today</h2>
        <p>Create a free account, add the next card you are handed, and set the reminder before you leave the room.</p>
        <Link href="/auth/sign-up" className="ixp-cta">Create a free account</Link>
      </section>

      <footer className="ixp-foot">
        <span>© 2026 Introdex</span>
        <nav><Link href="/auth/sign-in">Sign in</Link><Link href="/privacy">Privacy</Link></nav>
      </footer>
    </main>
  );
}
