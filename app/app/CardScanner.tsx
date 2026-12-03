"use client";
import { useRef, useState } from "react";
import { ArrowLeft, Camera, ImagePlus, LoaderCircle, RotateCcw, ScanLine, X } from "lucide-react";

type Fields = { fullName:string; jobTitle:string; company:string; email:string; phoneE164:string; location:string };
const empty:Fields = { fullName:"", jobTitle:"", company:"", email:"", phoneE164:"", location:"" };

export default function CardScanner({ onClose, onSaved }: { onClose:()=>void; onSaved:()=>void }) {
  const [image,setImage]=useState<string|null>(null);
  const [fields,setFields]=useState<Fields>(empty);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const input=useRef<HTMLInputElement>(null);
  function choose(file?:File){ if(!file)return; if(!file.type.startsWith("image/")){setError("Choose an image file.");return;} if(file.size>12*1024*1024){setError("Image must be smaller than 12 MB.");return;} setError("");setImage(URL.createObjectURL(file)); }
  async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const res=await fetch("/api/contacts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...fields,source:"business_card",category:"Professional",metAt:"Scanned business card"})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Could not save contact.");onSaved();}catch(err){setError(err instanceof Error?err.message:"Could not save contact.");}finally{setBusy(false);}}
  return <div className="scanner-backdrop" role="presentation" onClick={onClose}><section className="scanner-modal" role="dialog" aria-modal="true" aria-labelledby="scanner-title" onClick={e=>e.stopPropagation()}>
    <header className="scanner-head"><div><span className="scanner-kicker"><ScanLine size={14}/> CARD CAPTURE</span><h2 id="scanner-title">Digitise a business card</h2><p>Take a photo or choose an image, then review the contact details before saving.</p></div><button type="button" className="icon-btn" onClick={onClose} aria-label="Close scanner"><X size={19}/></button></header>
    <input ref={input} hidden type="file" accept="image/*" capture="environment" onChange={e=>choose(e.target.files?.[0])}/>
    {!image?<div className="scanner-drop"><div className="scanner-symbol"><Camera size={28}/></div><b>Capture a business card</b><span>Use your camera or select a photo from your gallery.</span><div className="scanner-choices"><button type="button" className="primary-btn" onClick={()=>input.current?.click()}><Camera size={17}/> Take photo</button><button type="button" className="secondary-btn" onClick={()=>{if(input.current)input.current.removeAttribute("capture");input.current?.click();}}><ImagePlus size={17}/> Choose image</button></div><small>JPG, PNG or WebP · Up to 12 MB</small></div>:<form onSubmit={save} className="scanner-form">
      <div className="scanner-preview"><img src={image} alt="Selected business card"/><button type="button" onClick={()=>{setImage(null);if(input.current)input.current.value="";}}><RotateCcw size={14}/> Replace photo</button></div>
      <div className="scanner-review"><div className="scanner-review-title"><b>Review contact details</b><span>Enter the details visible on the card</span></div>
        <label>Full name *<input required maxLength={200} value={fields.fullName} onChange={e=>setFields(v=>({...v,fullName:e.target.value}))} placeholder="e.g. Ada Okafor"/></label>
        <div className="scanner-grid"><label>Job title<input value={fields.jobTitle} onChange={e=>setFields(v=>({...v,jobTitle:e.target.value}))} placeholder="Managing Director"/></label><label>Company<input value={fields.company} onChange={e=>setFields(v=>({...v,company:e.target.value}))} placeholder="Company name"/></label></div>
        <label>Email<input type="email" value={fields.email} onChange={e=>setFields(v=>({...v,email:e.target.value}))} placeholder="name@company.com"/></label>
        <div className="scanner-grid"><label>Phone number<input type="tel" value={fields.phoneE164} onChange={e=>setFields(v=>({...v,phoneE164:e.target.value}))} placeholder="+234 800 000 0000"/></label><label>Location<input value={fields.location} onChange={e=>setFields(v=>({...v,location:e.target.value}))} placeholder="Lagos, Nigeria"/></label></div>
        <p className="scanner-note">This first capture release keeps the card photo in this session and lets you verify details before saving. Automatic text recognition is the next scanner upgrade.</p>
        {error&&<p className="scanner-error" role="alert">{error}</p>}
        <footer><button type="button" className="secondary-btn" onClick={()=>setImage(null)}><ArrowLeft size={15}/> Back</button><button className="primary-btn" disabled={busy||!fields.fullName.trim()}>{busy?<><LoaderCircle size={16}/> Saving…</>:"Save contact"}</button></footer>
      </div>
    </form>}
    {error&&!image&&<p className="scanner-error" role="alert">{error}</p>}
  </section></div>;
}
