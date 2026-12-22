"use client";
import { useId, useRef, useState, type FormEvent } from "react";

export function NotifyMe({slug}: {slug:string}) {
  const id=useId(), input=useRef<HTMLInputElement>(null);
  const [open,setOpen]=useState(false),[saving,setSaving]=useState(false),[done,setDone]=useState(false),[error,setError]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(saving) return; setSaving(true); setError("");
    const form=new FormData(e.currentTarget);
    try {
      const response=await fetch("/api/availability-request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug,email:form.get("email"),firstName:form.get("firstName"),website:form.get("website")})});
      const body=await response.json();
      if(!response.ok||body.saved!==true) throw new Error(body.error||"We couldn’t save your request. Please try again.");
      setDone(true);
    }catch(reason){setError(reason instanceof Error?reason.message:"We couldn’t save your request. Please try again.");}finally{setSaving(false);}
  }
  return <section className="space-y-3" aria-label="Availability alerts">
    {!open && <button type="button" aria-expanded={false} aria-controls={id} onClick={()=>{setOpen(true);requestAnimationFrame(()=>input.current?.focus());}} className="btn-fun bg-gradient-to-r from-bubblegum to-grape text-white rounded-2xl px-6 py-4 w-full font-bold">Notify me</button>}
    {open && !done && <form id={id} onSubmit={submit} className="space-y-3 rounded-2xl border border-grape/20 bg-white p-4">
      <label htmlFor={`${id}-name`} className="block font-bold">First name <span className="font-normal text-gray-500">(optional)</span></label>
      <input id={`${id}-name`} type="text" name="firstName" maxLength={60} autoComplete="given-name" className="w-full rounded-lg border p-3" />
      <label htmlFor={`${id}-email`} className="block font-bold">Email for an availability alert</label>
      <input id={`${id}-email`} ref={input} type="email" name="email" maxLength={254} autoComplete="email" required className="w-full rounded-lg border p-3" />
      <div hidden><label htmlFor={`${id}-website`}>Leave blank</label><input id={`${id}-website`} tabIndex={-1} autoComplete="off" name="website" /></div>
      <p className="text-sm">Used only for an availability alert about this item. No order, charge, reservation, or newsletter signup. <a href="/privacy" className="underline">Privacy Policy</a></p>
      <button type="submit" disabled={saving} className="btn-fun rounded-xl bg-grape p-3 font-bold text-white">{saving?"Saving…":"Save my request"}</button>
      {error&&<p role="alert" className="text-red-800">{error}</p>}
    </form>}
    {done&&<p role="status" className="rounded-xl bg-white border border-grape/20 p-4">Request saved. No order was placed.</p>}
  </section>;
}
