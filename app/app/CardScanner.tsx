"use client";
import { useEffect, useRef, useState } from "react";
import { extractCardFields, type CardFields } from "@/lib/card-fields";
import { cardPhotoBlob, readCard, shrinkPhoto, turnedPhotoUrl, type Rotation } from "@/lib/card-image";
import { Camera, ImagePlus, LoaderCircle, RotateCcw, RotateCw, ScanLine, X } from "lucide-react";

type Fields = { fullName:string; jobTitle:string; company:string; email:string; phoneE164:string; officePhone:string; whatsappPhone:string; location:string; metAt:string; privateNotes:string };
const empty:Fields = { fullName:"", jobTitle:"", company:"", email:"", phoneE164:"", officePhone:"", whatsappPhone:"", location:"", metAt:"Scanned business card", privateNotes:"" };
export default function CardScanner({ onClose, onSaved }: { onClose:()=>void; onSaved:()=>void }) {
  const [image,setImage]=useState<string|null>(null);
  const [fields,setFields]=useState<Fields>(empty);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [ocrBusy,setOcrBusy]=useState(false);
  const [ocrLanguage,setOcrLanguage]=useState("eng");
  const [ocrProgress,setOcrProgress]=useState(0);
  const [ocrText,setOcrText]=useState("");
  const [rotation,setRotation]=useState<Rotation>(0);
  const [turning,setTurning]=useState(false);
  const [keepPhoto,setKeepPhoto]=useState(true);
  const [shown,setShown]=useState<string|null>(null);
  const shownUrl=useRef<string|null>(null);
  function showTurned(next:string|null){ if(shownUrl.current)URL.revokeObjectURL(shownUrl.current); shownUrl.current=next&&next!==url.current?next:null; setShown(next); }
  const [notice,setNotice]=useState("");
  const input=useRef<HTMLInputElement>(null);
  const run=useRef(0);
  const filled=useRef<Partial<CardFields>>({});
  const [camera,setCamera]=useState<MediaStream|null>(null);
  const [noCamera,setNoCamera]=useState(false);
  const [ready,setReady]=useState(false);
  const video=useRef<HTMLVideoElement>(null);
  const picking=useRef(0);
  const stream=useRef<MediaStream|null>(null);
  const url=useRef<string|null>(null);
  function stopCamera(){ stream.current?.getTracks().forEach(track=>track.stop()); stream.current=null; setCamera(null); setReady(false); }
  // Release the camera and photo when the scanner closes.
  useEffect(()=>()=>{ picking.current++; stream.current?.getTracks().forEach(track=>track.stop()); if(url.current)URL.revokeObjectURL(url.current); if(shownUrl.current)URL.revokeObjectURL(shownUrl.current); },[]);
  useEffect(()=>{ if(video.current&&camera)video.current.srcObject=camera; },[camera]);
  // The camera runs inside the page, so the browser is not pushed out of memory by a separate camera app.
  async function openCamera(){
    if(noCamera||!navigator.mediaDevices?.getUserMedia){openFiles(true);return;}
    const request=++picking.current; setError("");
    try{
      const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}}});
      if(request!==picking.current){next.getTracks().forEach(track=>track.stop());return;}
      stream.current?.getTracks().forEach(track=>track.stop());
      stream.current=next; setCamera(next);
    }catch{ if(request===picking.current){setNoCamera(true);setError("The camera couldn't open here. Tap Take photo again to use your phone's camera app, or choose an image.");} }
  }
  function openFiles(useCamera:boolean){ if(useCamera)input.current?.setAttribute("capture","environment");else input.current?.removeAttribute("capture"); input.current?.click(); }
  async function loadPhoto(source:CanvasImageSource,width:number,height:number){
    const request=++picking.current;
    const next=await shrinkPhoto(source,width,height);
    if(request!==picking.current){URL.revokeObjectURL(next);return;}
    stopCamera(); reset(); url.current=next; setImage(next); void extractText(next,ocrLanguage);
  }
  async function capture(){ const frame=video.current; if(!frame?.videoWidth)return; try{await loadPhoto(frame,frame.videoWidth,frame.videoHeight);}catch(err){setError(err instanceof Error?err.message:"Could not take the photo.");} }
  function reset(){ run.current++; filled.current={}; if(url.current)URL.revokeObjectURL(url.current); url.current=null; showTurned(null); setImage(null); setFields(empty); setOcrText(""); setOcrBusy(false); setRotation(0); setTurning(false); setNotice(""); setError(""); if(input.current)input.current.value=""; }
  async function choose(file?:File){
    if(!file)return;
    if(!file.type.startsWith("image/")){setError("Choose an image file.");return;}
    if(file.size>12*1024*1024){setError("Image must be smaller than 12 MB.");return;}
    setError("");
    const original=URL.createObjectURL(file);
    try{ const photo=new Image(); photo.src=original; await photo.decode(); await loadPhoto(photo,photo.naturalWidth,photo.naturalHeight); }
    catch{ setError("This photo couldn't be opened. Close other apps, then try again or choose a smaller image."); }
    finally{ URL.revokeObjectURL(original); if(input.current)input.current.value=""; }
  }
  // Without a fixed rotation, every orientation is tried and the most readable one wins.
  async function extractText(url:string,language:string,only?:Rotation){
    const current=++run.current;
    setOcrBusy(true);setOcrProgress(0);setTurning(false);setNotice("");setError("");
    try{
      const photo=new Image(); photo.src=url; await photo.decode();
      const {createWorker}=await import("tesseract.js");
      const worker=await createWorker(language==="eng+fra"?["eng","fra"]:language,1,{logger:(m)=>{if(m.status==="recognizing text"&&current===run.current)setOcrProgress(Math.round((m.progress||0)*100));}});
      try{
        const result=await readCard(worker,photo,only,()=>{if(current===run.current)setTurning(true);});
        if(current!==run.current)return;
        setRotation(result.rotation); setOcrText(result.text); showTurned(await turnedPhotoUrl(url,result.rotation));
        if(only===undefined&&result.rotation)setNotice(result.rotation===180?"Your card was upside down. We turned it for you.":"Your card was sideways. We turned it for you.");
        const found=extractCardFields(result.text);
        const previous=filled.current;
        filled.current=found;
        // Replace what an earlier read filled in, but keep anything typed by hand.
        setFields(values=>{const next={...values};for(const key of Object.keys(found) as (keyof CardFields)[]){if(!values[key]||values[key]===previous[key])next[key]=found[key];}return next;});
        if(!found.fullName&&!found.email&&!found.phoneE164)setError("We couldn't read this card clearly. Rotate it upright, retake it in good light, or enter the details manually.");
      }finally{await worker.terminate();}
    }catch(err){if(current===run.current)setError(err instanceof Error?err.message:"Text recognition failed. You can still enter the details manually.");}
    finally{if(current===run.current)setOcrBusy(false);}
  }
  function rotate(){ if(!image)return; const next=((rotation+90)%360) as Rotation; setRotation(next); void extractText(image,ocrLanguage,next); }
  // The card photo is optional, so a failure here never loses the saved contact.
  async function storePhoto(id:string){ if(!keepPhoto||!image)return; try{ const blob=await cardPhotoBlob(image,rotation); if(blob)await fetch(`/api/contacts/${id}/photo`,{method:"PUT",headers:{"Content-Type":"image/jpeg"},body:blob}); }catch{} }
  // Sends only which fields were read, fixed or typed in by hand. Never the card text or the person.
  function reportScan(){ try{ if(!image)return; const found=filled.current as Record<string,string|undefined>; const final=fields as unknown as Record<string,string|undefined>; const keys=new Set([...Object.keys(found),...Object.keys(final)]); const read:string[]=[],corrected:string[]=[],missed:string[]=[]; for(const key of keys){ const a=(found[key]||"").trim(), b=(final[key]||"").trim(); if(a){read.push(key); if(a!==b)corrected.push(key);} else if(b)missed.push(key); } void fetch("/api/scan-stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({read,corrected,missed}),keepalive:true}).catch(()=>{}); }catch{} }
  async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{let res=await fetch("/api/contacts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...fields,phoneE164:fields.phoneE164.trim(),phones:[{label:"Mobile",number:fields.phoneE164.trim()},{label:"Office",number:fields.officePhone.trim()},{label:"WhatsApp",number:fields.whatsappPhone.trim()}].filter(p=>p.number),source:"business_card",category:"Professional"})});let data=await res.json();if(res.status===409&&data.duplicate){const match=data.duplicate;const details=[match.fullName,match.email,match.phoneE164].filter(Boolean).join(" · ");if(!window.confirm(`A possible duplicate already exists${details?` (${details})`:""}. Save another copy anyway?`))return;res=await fetch("/api/contacts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...fields,phoneE164:fields.phoneE164.trim(),phones:[{label:"Mobile",number:fields.phoneE164.trim()},{label:"Office",number:fields.officePhone.trim()},{label:"WhatsApp",number:fields.whatsappPhone.trim()}].filter(p=>p.number),source:"business_card",category:"Professional",allowDuplicate:true})});data=await res.json();}if(!res.ok)throw new Error(data.error||"Could not save contact.");await storePhoto(data.contact?.id);reportScan();onSaved();}catch(err){setError(err instanceof Error?err.message:"Could not save contact.");}finally{setBusy(false);}}
  return <div className="scanner-backdrop" role="presentation" onClick={onClose}><section className="scanner-modal" role="dialog" aria-modal="true" aria-labelledby="scanner-title" onClick={e=>e.stopPropagation()}>
    <header className="scanner-head"><div><span className="scanner-kicker"><ScanLine size={14}/> CARD CAPTURE</span><h2 id="scanner-title">Digitise a business card</h2><p>Take a photo or choose an image, then review the contact details before saving.</p></div><button type="button" className="icon-btn" onClick={onClose} aria-label="Close scanner"><X size={19}/></button></header>
    <input ref={input} hidden type="file" accept="image/*" capture="environment" onChange={e=>void choose(e.target.files?.[0])}/>
    {!image&&camera?<div className="scanner-drop"><video ref={video} className="scanner-video" autoPlay playsInline muted onLoadedData={()=>setReady(true)}/><span>Fill the picture with the card and hold still.</span><div className="scanner-choices"><button type="button" className="primary-btn" onClick={()=>void capture()} disabled={!ready}><Camera size={17}/> Capture</button><button type="button" className="secondary-btn" onClick={()=>{picking.current++;stopCamera();}}>Cancel</button></div></div>:!image?<div className="scanner-drop"><div className="scanner-symbol"><Camera size={28}/></div><b>Capture a business card</b><span>Use your camera or select a photo from your gallery. Any way up is fine.</span><div className="scanner-choices"><button type="button" className="primary-btn" onClick={()=>void openCamera()}><Camera size={17}/> Take photo</button><button type="button" className="secondary-btn" onClick={()=>openFiles(false)}><ImagePlus size={17}/> Choose image</button></div><small>JPG, PNG or WebP · Up to 12 MB</small></div>:<form onSubmit={save} className="scanner-form">
      <div className="scanner-preview"><img src={shown??image} alt="Selected business card"/><button type="button" onClick={reset}><RotateCcw size={14}/> Replace photo</button><button type="button" onClick={rotate} disabled={ocrBusy}><RotateCw size={14}/> Rotate and read again</button><label className="scanner-language">Recognition language<select value={ocrLanguage} onChange={e=>setOcrLanguage(e.target.value)} disabled={ocrBusy}><option value="eng">English</option><option value="fra">French</option><option value="ara">Arabic</option><option value="eng+fra">English + French</option></select></label><button type="button" className="scanner-ocr-btn" onClick={()=>void extractText(image,ocrLanguage)} disabled={ocrBusy}>{ocrBusy?<><LoaderCircle size={15}/> {turning?"Trying another way up…":"Reading card…"} {ocrProgress}%</>:<><ScanLine size={15}/> Read card again</>}</button>{notice&&<p className="scanner-note" role="status">{notice}</p>}{ocrText&&<details className="scanner-raw"><summary>View recognised text</summary><pre>{ocrText}</pre></details>}</div>
      <div className="scanner-review"><div className="scanner-review-title"><b>Review contact details</b><span>Enter the details visible on the card</span></div>
        <label>Full name *<input required maxLength={200} value={fields.fullName} onChange={e=>setFields(v=>({...v,fullName:e.target.value}))} placeholder="e.g. Ada Okafor"/></label>
        <div className="scanner-grid"><label>Job title<input value={fields.jobTitle} onChange={e=>setFields(v=>({...v,jobTitle:e.target.value}))} placeholder="Managing Director"/></label><label>Company<input value={fields.company} onChange={e=>setFields(v=>({...v,company:e.target.value}))} placeholder="Company name"/></label></div>
        <label>Email<input type="email" value={fields.email} onChange={e=>setFields(v=>({...v,email:e.target.value}))} placeholder="name@company.com"/></label>
        <div className="scanner-grid"><label>Mobile number<input type="tel" value={fields.phoneE164} onChange={e=>setFields(v=>({...v,phoneE164:e.target.value}))} placeholder="+234 800 000 0000"/></label><label>Office number<input type="tel" value={fields.officePhone} onChange={e=>setFields(v=>({...v,officePhone:e.target.value}))} placeholder="Office line"/></label><label>WhatsApp number<input type="tel" value={fields.whatsappPhone} onChange={e=>setFields(v=>({...v,whatsappPhone:e.target.value}))} placeholder="WhatsApp number"/></label><label>Location<input value={fields.location} onChange={e=>setFields(v=>({...v,location:e.target.value}))} placeholder="Lagos, Nigeria"/></label></div><label>Where did you meet?<input value={fields.metAt} onChange={e=>setFields(v=>({...v,metAt:e.target.value}))} placeholder="Event, introduction or place"/></label><label>Private relationship note<textarea rows={3} value={fields.privateNotes} onChange={e=>setFields(v=>({...v,privateNotes:e.target.value}))} placeholder="What should you remember about this person?"/></label>
        <label className="scanner-keep"><input type="checkbox" checked={keepPhoto} onChange={e=>setKeepPhoto(e.target.checked)}/><span>Save the card photo with this contact. It is shown at the top of their profile, and only you can see it.</span></label>
        <p className="scanner-note">Review every extracted field before saving. Text is read in your browser and the photo is not sent to an OCR service. The photo is uploaded to Introdex only if the box above is ticked.</p>
        {error&&<p className="scanner-error" role="alert">{error}</p>}
        <footer><button type="button" className="secondary-btn" onClick={reset}>Back</button><button className="primary-btn" disabled={busy||!fields.fullName.trim()}>{busy?<><LoaderCircle size={16}/> Saving…</>:"Save contact"}</button></footer>
      </div>
    </form>}
    {error&&!image&&<p className="scanner-error" role="alert">{error}</p>}
  </section></div>;
}
