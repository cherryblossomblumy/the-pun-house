"use client";
import { useState, type FormEvent } from "react";

export function NewsletterSignup() {
  const [saving,setSaving]=useState(false),[done,setDone]=useState(false),[error,setError]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(saving) return; setSaving(true); setError("");
    const form=new FormData(e.currentTarget);
    try {
      const response=await fetch("/api/newsletter",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:form.get("email"),website:form.get("website")})});
      const body=await response.json();
      if(!response.ok||body.saved!==true) throw new Error(body.error||"We couldn’t save your signup. Please try again.");
      setDone(true);
    }catch(reason){setError(reason instanceof Error?reason.message:"We couldn’t save your signup. Please try again.");}finally{setSaving(false);}
  }
  if (done) return <p role="status" className="text-sunshine font-bold">You&apos;re on the list! 🎉</p>;
  return <form onSubmit={submit}>
    <div className="flex gap-2">
      <input type="email" name="email" required maxLength={254} autoComplete="email" aria-label="Email for updates" placeholder="your@email.com" className="min-w-0 flex-1 px-3 py-2 rounded-full bg-white/10 border border-grape-light text-white placeholder-gray-400 text-sm focus:outline-none focus:border-bubblegum" />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
      <button type="submit" disabled={saving} className="btn-fun bg-gradient-to-r from-bubblegum to-coral text-white px-4 py-2 rounded-full font-bold text-sm">{saving?"Saving…":"Join!"}</button>
    </div>
    {error&&<p role="alert" className="mt-2 text-sm text-coral">{error}</p>}
  </form>;
}
