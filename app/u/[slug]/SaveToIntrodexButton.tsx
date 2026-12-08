"use client";
import { useState } from "react";

export default function SaveToIntrodexButton({ slug }: { slug: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function save() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/public/${encodeURIComponent(slug)}/save`, { method: "POST" });
      const data = await response.json();
      if (response.status === 401) {
        window.location.href = `/auth/sign-in?next=${encodeURIComponent(`/u/${slug}`)}`;
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not save this contact.");
      setMessage(data.alreadySaved ? "This person is already in your Introdex." : "Saved to your Introdex.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save this contact.");
    } finally {
      setBusy(false);
    }
  }
  return <div style={{display:"grid",justifyItems:"center",gap:9}}>
    <button type="button" onClick={save} disabled={busy} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"13px 20px",border:0,borderRadius:12,background:"#211e3e",color:"#fff",fontWeight:700,cursor:busy?"wait":"pointer",opacity: busy ? 0.7 : 1}}>
      {busy ? "Saving…" : "Save to my Introdex"}
    </button>
    {message && <p role="status" style={{fontSize:12,color:"#625d7e",margin:0}}>{message}</p>}
    <a href={`/api/public/${slug}/vcard`} style={{fontSize:12,color:"#6955e8",textDecoration:"none"}}>Or download contact card (.vcf)</a>
  </div>;
}
