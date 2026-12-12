import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy — Introdex" };

// Set both in Vercel before release.
const operator = process.env.NEXT_PUBLIC_OPERATOR_NAME;
const email = process.env.NEXT_PUBLIC_PRIVACY_EMAIL;

export default function PrivacyPage() {
  return <main className="ixp ixp-doc">
    <Link href="/" className="ixp-back">Back to Introdex</Link>
    <h1>Privacy</h1>
    {operator && <p>Introdex is operated by {operator}.</p>}
    <h2>What we store</h2>
    <ul>
      <li>Your account name and email address.</li>
      <li>The contacts you save, including their details, where you met and your private notes.</li>
      <li>Your digital identity profile.</li>
      <li>On the device you use, a copy of your contact list is kept so it opens without a signal. It is removed when you sign out.</li>
    </ul>
    <h2>Who can see it</h2>
    <p>Your contacts and private notes are shown only to you in the app. Your identity profile is public only while you choose to publish it. Anyone with its link can then view and save the details on it.</p>
    <p>To limit abuse, we keep short-lived counters built from scrambled copies of network addresses, email addresses and account IDs.</p>
    <h2>Card scanning</h2>
    <p>Text recognition runs in your browser. The photo is not sent to any recognition service. The recognition engine and language files are downloaded from a third-party content network.</p>
    <p>When you save a scanned contact you can keep a copy of the card photo with it. It is stored in our database, shown only to you, and deleted when you remove the photo or the contact, or delete your account. Untick the box on the scan screen to keep nothing. Cards carry other people's details, so keep photos only of cards you were given.</p>
    <p>To improve scanning, we keep anonymous counts of how often a scan was read correctly, corrected by you or typed in by hand, and which fields. These counts are not linked to you and never contain card text, names or photos.</p>
    <h2>Service providers</h2>
    <p>We use Vercel to host the app and Neon for the database and sign-in.</p>
    <h2>Your choices</h2>
    <p>You can export your contacts, edit or delete any of them, and delete your whole account from your profile screen. That removes your contacts, notes, card photos, public profile and your sign-in record.</p>
    {email && <p>Questions, requests about your data, or removal of your sign-in record: <a href={`mailto:${email}`}>{email}</a></p>}
    <p>If someone saved your details in their Introdex and you want them removed, ask them to delete the contact. They are the only person who can see it.{email && <> If you cannot reach them, email <a href={`mailto:${email}`}>{email}</a> and we will help.</>}</p>
  </main>;
}
