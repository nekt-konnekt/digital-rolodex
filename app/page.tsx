import Link from "next/link";
import { ArrowRight, ScanLine, ContactRound, QrCode, Search, Check, Users, Sparkles, Camera, Smartphone } from "lucide-react";

const features = [
  { icon: ScanLine, number: "01", title: "A card becomes a connection.", text: "Photograph a business card and turn those details into a contact you can actually find again.", image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85", alt: "Professionals sharing ideas around a meeting table", tone: "coral" },
  { icon: ContactRound, number: "02", title: "Your people, all in one place.", text: "Keep names, roles, companies and the story behind the introduction in one searchable home.", image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=85", alt: "A diverse team collaborating at work", tone: "lavender" },
  { icon: QrCode, number: "03", title: "Make the next hello effortless.", text: "Share a digital identity with a QR code and let people save the details you choose to share.", image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85", alt: "Person using a smartphone to connect", tone: "mint" },
];

export default function LandingPage() {
  return <main className="landing">
    <header className="site-header">
      <Link href="/" className="site-brand"><span className="brand-mark"><ContactRound size={21}/></span><b>rolodex<span className="brand-dot">.</span></b></Link>
      <nav className="site-nav"><a href="#how">How it works</a><a href="#features">Explore Rolodex</a><a href="#identity">Digital identity</a></nav>
      <div className="site-actions"><Link href="/auth/sign-in" className="text-link">Log in</Link><Link href="/auth/sign-up" className="primary-btn">Get started <ArrowRight size={15}/></Link></div>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line"/> YOUR NETWORK, WITH A MEMORY</div>
        <h1>Every good connection deserves a <em>second hello.</em></h1>
        <p>That business card from the conference. The person you met over coffee. The introduction you meant to follow up on. Keep the people behind your progress close.</p>
        <div className="hero-actions"><Link href="/auth/sign-up" className="primary-btn">Build your Rolodex <ArrowRight size={16}/></Link><a href="#how" className="hero-secondary">See how it works ↓</a></div>
        <div className="hero-proof"><span className="proof-icon"><Users size={17}/></span><span>For builders, founders and professionals<br/><b>who know relationships are everything.</b></span></div>
      </div>
      <div className="hero-visual">
        <div className="hero-photo-main"><img src="https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=90" alt="Friends and colleagues connecting around a table"/><div className="photo-caption"><span>MEET PEOPLE.</span><b>Remember the details.</b></div></div>
        <div className="photo-card photo-card-top"><img src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=500&q=85" alt="Professional networking conversation"/><span><Sparkles size={13}/> A connection worth keeping</span></div>
        <div className="floating-card"><span className="scan-badge"><Check size={16}/></span><span><b>New connection saved</b><small>Ready when you need it.</small></span></div>
        <div className="hero-sticker"><QrCode size={20}/><span>YOUR IDENTITY<br/><b>ONE SIMPLE SCAN</b></span></div>
      </div>
    </section>

    <div className="manifesto-strip"><span>CAPTURE THE MOMENT.</span><i/><span>KEEP THE CONTEXT.</span><i/><span>MAKE THE FOLLOW-UP.</span></div>

    <section className="feature-section" id="features">
      <div className="section-intro"><div className="eyebrow">MEET YOUR NEW MEMORY</div><h2>From a quick hello<br/>to a <em>lasting connection.</em></h2><p>Rolodex brings the moments, people and details that make your network valuable into one simple place.</p></div>
      <div className="feature-grid">{features.map((f) => <article className={`feature-card feature-${f.tone}`} key={f.number}>
        <div className="feature-photo"><img src={f.image} alt={f.alt}/><span>{f.number}</span></div>
        <div className="feature-body"><div className="feature-icon"><f.icon size={20}/></div><h3>{f.title}</h3><p>{f.text}</p><a href="#how" aria-label={`Learn about ${f.title}`}>Explore <ArrowRight size={14}/></a></div>
      </article>)}</div>
    </section>

    <section className="how-section" id="how">
      <div className="how-heading"><div className="eyebrow">NO MORE “WHERE DID I PUT THAT CARD?”</div><h2>Three small steps.<br/><em>A stronger network.</em></h2><p>Keep the useful details close, without turning networking into another chore.</p><div className="how-photo"><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85" alt="Hands using a phone for a digital task"/></div></div>
      <div className="steps">
        <article className="step"><span>01</span><div className="step-icon"><Camera size={19}/></div><h3>Capture</h3><p>Scan a business card or add a person in seconds.</p></article>
        <article className="step"><span>02</span><div className="step-icon"><Sparkles size={19}/></div><h3>Make it yours</h3><p>Review details, add context and organise your network.</p></article>
        <article className="step"><span>03</span><div className="step-icon"><Search size={19}/></div><h3>Find your people</h3><p>Bring the right person to mind when the moment matters.</p></article>
      </div>
    </section>

    <section className="identity-section" id="identity">
      <div className="identity-photo"><img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1100&q=90" alt="A team of professionals working together"/><div className="identity-photo-note"><Smartphone size={17}/><span>Meet once.<br/><b>Stay connected.</b></span></div></div>
      <div className="identity-copy"><div className="eyebrow">YOUR DIGITAL INTRODUCTION</div><h2>Make your next introduction <em>feel easy.</em></h2><p>Give people one simple way to save the details you choose to share. Your digital identity is ready when you are — no paper stack required.</p><div className="identity-benefits"><span><Check size={15}/> Share what matters to you</span><span><Check size={15}/> Let people connect with a scan</span><span><Check size={15}/> Keep your professional details together</span></div><Link href="/auth/sign-up" className="dark-link">Create your identity <ArrowRight size={16}/></Link></div>
    </section>

    <section className="closing-cta"><div className="closing-decoration">✳</div><div className="eyebrow">START WITH ONE CONNECTION</div><h2>Good people are hard to find.<br/><em>Make them easy to remember.</em></h2><p>Build a Rolodex that grows with your work and the people you meet.</p><Link href="/auth/sign-up" className="primary-btn">Get started for free <ArrowRight size={16}/></Link></section>
    <footer className="site-footer"><Link href="/" className="site-brand"><span className="brand-mark"><ContactRound size={18}/></span><b>rolodex<span className="brand-dot">.</span></b></Link><span>Your people, remembered.</span><div><Link href="/auth/sign-in">Log in</Link><Link href="/auth/sign-up">Create account</Link></div><small>© 2026 Rolodex</small></footer>
  </main>;
}