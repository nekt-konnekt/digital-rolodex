import { notFound } from "next/navigation";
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
  const name = user.displayName || "Rolodex member";
  const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://digital-rolodexx.vercel.app"}/u/${slug}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=12&data=${encodeURIComponent(shareUrl)}`;
  return <main style={{minHeight:"100vh",background:"#f8f7ff",color:"#211e3e",fontFamily:"Arial,sans-serif",padding:"32px 18px",display:"grid",placeItems:"center"}}>
    <article style={{width:"min(100%,520px)",background:"#fff",border:"1px solid #e9e6f4",borderRadius:28,padding:"36px 28px",boxShadow:"0 18px 60px #211e3e12",textAlign:"center"}}>
      <div style={{width:68,height:68,borderRadius:22,margin:"0 auto 18px",display:"grid",placeItems:"center",background:"#6955e8",color:"#fff",fontSize:25,fontWeight:800}}>{name.split(/\\s+/).map(v=>v[0]).slice(0,2).join("").toUpperCase()}</div>
      <div style={{fontSize:11,letterSpacing:3,fontWeight:700,color:"#6955e8"}}>ROLodex · DIGITAL IDENTITY</div>
      <h1 style={{fontSize:34,letterSpacing:-1.2,margin:"12px 0 6px"}}>{name}</h1>
      {profile.headline&&<p style={{fontSize:17,color:"#625d7e",margin:"0 0 6px"}}>{profile.headline}</p>}
      {profile.company&&<p style={{fontSize:14,color:"#85819a",margin:"0 0 18px"}}>{profile.company}</p>}
      {profile.bio&&<p style={{fontSize:14,lineHeight:1.7,color:"#625d7e",margin:"20px 0"}}>{profile.bio}</p>}
      <div style={{display:"grid",gap:10,margin:"24px 0",textAlign:"left"}}>
        {profile.publicEmail&&<a style={itemStyle} href={`mailto:${profile.publicEmail}`}>✉ &nbsp;{profile.publicEmail}</a>}
        {profile.publicPhone&&<a style={itemStyle} href={`tel:${profile.publicPhone}`}>☎ &nbsp;{profile.publicPhone}</a>}
        {profile.website&&<a style={itemStyle} href={/^https?:\\/\\//i.test(profile.website)?profile.website:`https://${profile.website}`} target="_blank" rel="noreferrer">↗ &nbsp;{profile.website}</a>}
      </div>
      <div style={{borderTop:"1px solid #eeeaf7",paddingTop:22,marginTop:22}}>
        <img src={qrUrl} alt="QR code to this public Rolodex identity" width="160" height="160" style={{borderRadius:12}}/>
        <p style={{fontSize:12,color:"#85819a",margin:"10px 0 18px"}}>Scan to open this digital identity</p>
        <a href={`/api/public/${slug}/vcard`} style={{display:"inline-flex",padding:"13px 20px",borderRadius:12,background:"#6955e8",color:"#fff",fontWeight:700,textDecoration:"none"}}>Save contact</a>
      </div>
      <p style={{fontSize:11,color:"#aaa6ba",marginTop:28}}>Shared with Rolodex · No account required</p>
    </article>
  </main>;
}
const itemStyle = {display:"block",padding:"13px 15px",border:"1px solid #eeeaf7",borderRadius:12,color:"#514a79",textDecoration:"none",fontSize:14};
