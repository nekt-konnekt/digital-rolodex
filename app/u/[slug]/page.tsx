import SaveToIntrodexButton from "./SaveToIntrodexButton";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { identityProfiles, users } from "@/lib/db/schema";

export const dynamic = "force-dynamic";
export default async function PublicIdentityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!db) notFound();
  const [user] = await db.select({ id: users.id, displayName: users.displayName, slug: users.slug }).from(users).where(eq(users.slug, slug)).limit(1);
  if (!user) notFound();
  const [profile] = await db.select().from(identityProfiles).where(eq(identityProfiles.userId, user.id)).limit(1);
  if (!profile?.isPublished) notFound();
  const name = user.displayName || "Introdex member";
  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://try-introdex.vercel.app"}/u/${slug}`;
  const qrUrl = await QRCode.toDataURL(shareUrl, { width: 240, margin: 1 });
  return <main className="ixp ixp-pub">
    <article className="ixp-pub-card">
      <div className="ixp-pub-av">{name.split(/\s+/).map(v=>v[0]).slice(0,2).join("").toUpperCase()}</div>
            <h1>{name}</h1>
      {profile.headline&&<p className="ixp-pub-role">{profile.headline}</p>}
      {profile.company&&<p className="ixp-pub-co">{profile.company}</p>}
      {profile.bio&&<p className="ixp-pub-bio">{profile.bio}</p>}
      <div className="ixp-pub-items">
        {profile.publicEmail&&<a className="ixp-pub-item" href={`mailto:${profile.publicEmail}`}>{profile.publicEmail}</a>}
        {profile.publicPhone&&<a className="ixp-pub-item" href={`tel:${profile.publicPhone}`}>{profile.publicPhone}</a>}
        {profile.website&&<a className="ixp-pub-item" href={/^https?:\/\//i.test(profile.website)?profile.website:`https://${profile.website}`} target="_blank" rel="noreferrer">{profile.website}</a>}
      </div>
      <div className="ixp-pub-qr">
        <img src={qrUrl} alt="QR code to this public Introdex identity" width="160" height="160"/>
        <p className="ixp-pub-cap">Scan to open this digital identity</p>
        <SaveToIntrodexButton slug={slug}/>
      </div>
      <p className="ixp-pub-foot">You can view and download this card without an account.</p>
    </article>
  </main>;
}
