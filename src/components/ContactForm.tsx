"use client";
import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [saving,setSaving]=useState(false),[done,setDone]=useState(false),[error,setError]=useState("");
  const [openedAt]=useState(()=>Date.now());
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(saving) return; setSaving(true); setError("");
    const form=new FormData(e.currentTarget);
    try {
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...Object.fromEntries(form),elapsed:Date.now()-openedAt})});
      const body=await response.json();
      if(!response.ok||body.saved!==true) throw new Error(body.error||"We couldn’t send your message. Please try again.");
      setDone(true);
    }catch(reason){setError(reason instanceof Error?reason.message:"We couldn’t send your message. Please try again.");}finally{setSaving(false);}
  }
  if (done) return <p role="status" className="rounded-xl bg-cream p-4 font-bold text-retro-dark">Got it! Your message is in. </p>;
  return <form onSubmit={submit} className="space-y-3">
    <label className="block font-bold text-retro-dark">Name <span className="font-normal text-gray-500">(optional)</span>
      <input name="name" maxLength={80} autoComplete="name" className="mt-1 w-full rounded-lg border p-3 font-normal" /></label>
    <label className="block font-bold text-retro-dark">Email
      <input name="email" type="email" required maxLength={254} autoComplete="email" className="mt-1 w-full rounded-lg border p-3 font-normal" /></label>
    <label className="block font-bold text-retro-dark">Message
      <textarea name="message" required maxLength={3000} rows={5} className="mt-1 w-full rounded-lg border p-3 font-normal" /></label>
    <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" />
    <p className="text-sm text-gray-500">Order question? Include your order number.</p>
    <button type="submit" disabled={saving} className="btn-fun rounded-full bg-grape px-6 py-3 font-bold text-white">{saving?"Sending…":"Send message"}</button>
    {error&&<p role="alert" className="text-red-800">{error}</p>}
  </form>;
}
