"use client";
import { useRef, useState } from "react";
import { ArrowLeft, Camera, ImagePlus, LoaderCircle, RotateCcw, ScanLine, X } from "lucide-react";

type Fields = { fullName:string; jobTitle:string; company:string; email:string; phoneE164:string; location:string };
const empty:Fields = { fullName:"", jobTitle:"", company:"", email:"", phoneE164:"", location:"" };
function normalizePhone(value:string){const raw=value.trim();const digits=raw.replace(/\D/g,"");if(!digits)return "";if(raw.startsWith("+"))return "+"+digits;if(digits.startsWith("234"))return "+"+digits;if(digits.startsWith("0")&&digits.length>=10)return "+234"+digits.slice(1);return raw;}
function extractCardFields(text:string):Partial<Fields>{const lines=text.split(/\r?\n/).map(v=>v.trim()).filter(v=>v.length>1);const email=text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0]||"";const phone=text.match(/(?:\+?\d[\d() .-]{7,}\d)/g)?.map(normalizePhone).find(v=>v.replace(/\D/g,"").length>=10)||"";const titlePattern=/\b(CEO|CTO|CFO|COO|Founder|Co-Founder|Director|Manager|Lead|Engineer|Designer|Consultant|Partner|President|Officer|Developer|Analyst|Architect|Executive|Managing Director)\b/i;const title=lines.find(v=>titlePattern.test(v))||"";const company=lines.find(v=>/\b(ltd|limited|llc|inc\.?|plc|group|ventures|technologies|technology|solutions|agency|studio|foundation|bank|university)\b/i.test(v))||"";const name=lines.find(v=>v.split(/\s+/).length>=2&&v.split(/\s+/).length<=4&&!/[@0-9]/.test(v)&&v!==title&&v!==company&&!/\b(www|http|email|phone|mobile|tel|address)\b/i.test(v))||"";return {fullName:name,jobTitle:title,company,email,phoneE164:phone} as Partial<Fields>;}

export default function CardScanner({ onClose, onSaved }: { onClose:()=>void; onSaved:()=>void }) {
  const [image,setImage]=useState<string|null>(null);
  const [fields,setFields]=useState<Fields>(empty);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [ocrBusy,setOcrBusy]=useState(false);
  const [ocrProgress,setOcrProgress]=useState(0);
  const [ocrText,setOcrText]=useState("");
  const input=useRef<HTMLInputElement>(null);
  function choose(file?:File){ if(!file)return; if(!file.type.startsWith("image/")){setError("Choose an image file.");return;} if(file.size>12*1024*1024){setError("Image must be smaller than 12 MB.");return;} setError("");setImage(URL.createObjectURL(file)); }
  async function extractText(){if(!image||ocrBusy)return;setOcrBusy(true);setOcrProgress(0);setError("");try{const {createWorker}=await import("tesseract.js");const worker=await createWorker("eng",1,{logger:(m)=>{if(m.status==="recognizing text")setOcrProgress(Math.round((m.progress||0)*100));}});try{const result=await worker.recognize(image);const text=result.data.text||"";setOcrText(text);const found=extractCardFields(text);setFields(current=>({...current,fullName:current.fullName||found.fullName||"",jobTitle:current.jobTitle||found.jobTitle||"",company:current.company||found.company||"",email:current.email||found.email||"",phoneE164:current.phoneE164||found.phoneE164||""}));if(!text.trim())setError("We couldn't read text from this image. Try a clearer, well-lit photo or enter the details manually.");}finally{await worker.terminate();}}catch(err){setError(err instanceof Error?err.message:"Text recognition failed. You can still enter the details manually.");}finally{setOcrBusy(false);}}
  async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const res=await fetch("/api/contacts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...fields,phoneE164:normalizePhone(fields.phoneE164),source:"business_card",category:"Professional",metAt:"Scanned business card"})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Could not save contact.");onSaved();}catch(err){setError(err instanceof Error?err.message:"Could not save contact.");}finally{setBusy(false);}}
  return <div className="scanner-backdrop" role="presentation" onClick={onClose}><section className="scanner-modal" role="dialog" aria-modal="true" aria-labelledby="scanner-title" onClick={e=>e.stopPropagation()}>
    <header className="scanner-head"><div><span className="scanner-kicker"><ScanLine size={14}/> CARD CAPTURE</span><h2 id="scanner-title">Digitise a business card</h2><p>Take a photo or choose an image, then review the contact details before saving.</p></div><button type="button" className="icon-btn" onClick={onClose} aria-label="Close scanner"><X size={19}/></button></header>
    <input ref={input} hidden type="file" accept="image/*" capture="environment" onChange={e=>choose(e.target.files?.[0])}/>
    {!image?<div className="scanner-drop"><div className="scanner-symbol"><Camera size={28}/></div><b>Capture a business card</b><span>Use your camera or select a photo from your gallery.</span><div className="scanner-choices"><button type="button" className="primary-btn" onClick={()=>{input.current?.setAttribute("capture","environment");input.current?.click();}}><Camera size={17}/> Take photo</button><button type="button" className="secondary-btn" onClick={()=>{if(input.current)input.current.removeAttribute("capture");input.current?.click();}}><ImagePlus size={17}/> Choose image</button></div><small>JPG, PNG or WebP · Up to 12 MB</small></div>:<form onSubmit={save} className="scanner-form">
      <div className="scanner-preview"><img src={image} alt="Selected business card"/><button type="button" onClick={()=>{setImage(null);setOcrText("");if(input.current)input.current.value="";}}><RotateCcw size={14}/> Replace photo</button><button type="button" className="scanner-ocr-btn" onClick={extractText} disabled={ocrBusy}>{ocrBusy?<><LoaderCircle size={15}/> Reading card… {ocrProgress}%</>:<><ScanLine size={15}/> Extract details with OCR</>}</button>{ocrText&&<details className="scanner-raw"><summary>View recognised text</summary><pre>{ocrText}</pre></details>}</div>
      <div className="scanner-review"><div className="scanner-review-title"><b>Review contact details</b><span>Enter the details visible on the card</span></div>
        <label>Full name *<input required maxLength={200} value={fields.fullName} onChange={e=>setFields(v=>({...v,fullName:e.target.value}))} placeholder="e.g. Ada Okafor"/></label>
        <div className="scanner-grid"><label>Job title<input value={fields.jobTitle} onChange={e=>setFields(v=>({...v,jobTitle:e.target.value}))} placeholder="Managing Director"/></label><label>Company<input value={fields.company} onChange={e=>setFields(v=>({...v,company:e.target.value}))} placeholder="Company name"/></label></div>
        <label>Email<input type="email" value={fields.email} onChange={e=>setFields(v=>({...v,email:e.target.value}))} placeholder="name@company.com"/></label>
        <div className="scanner-grid"><label>Phone number<input type="tel" value={fields.phoneE164} onChange={e=>setFields(v=>({...v,phoneE164:e.target.value}))} placeholder="+234 800 000 0000"/></label><label>Location<input value={fields.location} onChange={e=>setFields(v=>({...v,location:e.target.value}))} placeholder="Lagos, Nigeria"/></label></div>
        <p className="scanner-note">Review every extracted field before saving. Recognition runs in your browser; the card image is not uploaded to an OCR service.</p>
        {error&&<p className="scanner-error" role="alert">{error}</p>}
        <footer><button type="button" className="secondary-btn" onClick={()=>setImage(null)}><ArrowLeft size={15}/> Back</button><button className="primary-btn" disabled={busy||!fields.fullName.trim()}>{busy?<><LoaderCircle size={16}/> Saving…</>:"Save contact"}</button></footer>
      </div>
    </form>}
    {error&&!image&&<p className="scanner-error" role="alert">{error}</p>}
  </section></div>;
}
