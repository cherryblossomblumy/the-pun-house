"use client";
import { useState, type FormEvent } from "react";

export function PunOfTheDay() {
  const [saving,setSaving]=useState(false),[done,setDone]=useState(false),[emailed,setEmailed]=useState(false),[error,setError]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(saving) return; setSaving(true); setError("");
    const form=new FormData(e.currentTarget);
    try {
      const response=await fetch("/api/pun-of-the-day",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:form.get("email"),website:form.get("website")})});
      const body=await response.json();
      if(!response.ok||body.saved!==true) throw new Error(body.error||"We couldn’t save your signup. Please try again.");
      setEmailed(body.emailed===true); setDone(true);
    }catch(reason){setError(reason instanceof Error?reason.message:"We couldn’t save your signup. Please try again.");}finally{setSaving(false);}
  }
  return (
    <section id="pun-of-the-day" className="mx-auto max-w-7xl px-5 pb-6">
      <div className="reveal rounded-[2rem] bg-butter px-6 py-12 text-center">
        <h2 className="text-3xl font-extrabold md:text-5xl" style={{ fontFamily: "var(--font-display)" }}>A pun a day.</h2>
        <p className="mx-auto mt-3 max-w-md">One groan-worthy pun in your inbox each day. Pop your email in.</p>
        {done ? <p role="status" className="mt-6 text-xl font-bold">{emailed ? "You're in. Check your inbox for a hello." : "You're on the list. Brace yourself."}</p> : (
          <form onSubmit={submit} className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row">
            <input type="email" name="email" required maxLength={254} autoComplete="email" aria-label="Email for pun of the day" placeholder="your@email.com" className="min-h-12 min-w-0 flex-1 rounded-full border-2 border-retro-dark bg-white px-5" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
            <button type="submit" disabled={saving} className="btn-fun btn-ink">{saving ? "Saving…" : "Send me puns"}</button>
          </form>
        )}
        {error && <p role="alert" className="mt-2 text-sm font-bold text-red-800">{error}</p>}
        <p className="mt-3 text-xs">Just puns. Unsubscribe anytime. <a href="/privacy" className="underline">Privacy Policy</a></p>
      </div>
    </section>
  );
}
