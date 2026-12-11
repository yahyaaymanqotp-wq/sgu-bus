import { useEffect, useState } from "react";
import { supabase, SGU } from "./lib/supabase";
import { getView, goTo } from "./lib/utils";
import type { Student, Line, BusItem, Trip, Booking } from "./lib/types";
import Header from "./components/Header";
import Landing from "./pages/Landing";
import OwnerPage from "./pages/OwnerPage";
import StudentPage from "./pages/StudentPage";
import SupervisorPage from "./pages/SupervisorPage";
export default function App(){
  const [view,setView]=useState(getView());
  const [students,setStudents]=useState<Student[]>([]); const [lines,setLines]=useState<Line[]>([]); const [buses,setBuses]=useState<BusItem[]>([]); const [trips,setTrips]=useState<Trip[]>([]); const [bookings,setBookings]=useState<Booking[]>([]); const [scans,setScans]=useState<any[]>([]); const [payments,setPayments]=useState<any[]>([]);
  const [msg,setMsg]=useState(""); const [pinInput,setPinInput]=useState(""); const [pinUnlocked,setPinUnlocked]=useState(false); const [ownerPin,setOwnerPin]=useState("1234");
  const [supPinInput,setSupPinInput]=useState(""); const [supUnlocked,setSupUnlocked]=useState(false); const [supPin,setSupPin]=useState("5555");
  useEffect(()=>{ const h=()=>{ setView(getView()); setPinUnlocked(false); setSupUnlocked(false); setMsg(""); }; addEventListener("popstate",h); return ()=>removeEventListener("popstate",h); },[]);
  async function loadAll(){ const [s,l,b,t,bk,sc,p,st]=await Promise.all([supabase.from("students").select("*").order("created_at",{ascending:false}),supabase.from("lines").select("*").order("created_at"),supabase.from("buses").select("*"),supabase.from("trips").select("*"),supabase.from("bookings").select("*"),supabase.from("scans").select("*").order("created_at",{ascending:false}),supabase.from("payments").select("*").order("created_at",{ascending:false}),supabase.from("settings").select("*")]); if(s.data) setStudents(s.data); if(l.data) setLines(l.data); if(b.data) setBuses(b.data); if(t.data) setTrips(t.data); if(bk.data) setBookings(bk.data); if(sc.data) setScans(sc.data); if(p.data) setPayments(p.data); const o=st.data?.find((x:any)=>x.kind==="ownerPin"); if(o) setOwnerPin(o.pin); const sp=st.data?.find((x:any)=>x.kind==="supervisorPin"); if(sp) setSupPin(sp.pin); }
  useEffect(()=>{ if(view!=="landing") loadAll(); },[view]);
  const title = view==="owner"?"لوحة صاحب الشركة":view==="student"?"بوابة الطالب":view==="supervisor"?"بوابة المشرف":`سيستم باص الجامعة - ${SGU}`;
  const logout=()=>{ setPinUnlocked(false); setSupUnlocked(false); goTo(""); };
  const wrap=(fn:(p:any)=>any)=>(updater:any)=>{ fn(updater); };
  return <div dir="rtl" className="min-h-screen"><Header title={title} onLogout={view!=="landing"?logout:undefined}/><main className="max-w-6xl mx-auto px-3 pb-24">{msg&&<div className="mt-3 bg-white border rounded-2xl px-3 py-2.5 text-[13px] font-bold flex justify-between"><span>{msg}</span><button onClick={()=>setMsg("")}>✕</button></div>}
  {view==="landing"&&<Landing/>}
  {view==="owner"&&!pinUnlocked&&<section className="max-w-md mx-auto bg-white rounded-3xl border p-6 mt-6 text-center"><h2 className="font-black text-[22px]">دخول صاحب الشركة</h2><input inputMode="numeric" value={pinInput} onChange={e=>setPinInput(e.target.value.replace(/\D/g,"").slice(0,4))} placeholder="••••" className="mt-4 w-full text-center font-black text-[26px] tracking-[0.5em] border rounded-2xl px-3 py-3"/><button onClick={()=>{ if(pinInput===ownerPin){ setPinUnlocked(true); loadAll(); } else setMsg("الرمز غلط."); }} className="w-full mt-3 bg-blue-900 text-white py-3.5 rounded-xl font-black">دخول</button></section>}
  {view==="owner"&&pinUnlocked&&<OwnerPage students={students} setStudents={wrap(setStudents)} lines={lines} setLines={wrap(setLines)} buses={buses} setBuses={wrap(setBuses)} trips={trips} setTrips={wrap(setTrips)} bookings={bookings} setMsg={setMsg} ownerPin={ownerPin} setOwnerPin={setOwnerPin} supPin={supPin} setSupPin={setSupPin} reload={loadAll}/>}
  {view==="student"&&<StudentPage trips={trips} bookings={bookings} setBookings={wrap(setBookings)} setMsg={setMsg}/>}
  {view==="supervisor"&&!supUnlocked&&<section className="max-w-md mx-auto bg-white rounded-3xl border p-6 mt-6 text-center"><h2 className="font-black text-[22px]">دخول المشرف</h2><input inputMode="numeric" value={supPinInput} onChange={e=>setSupPinInput(e.target.value.replace(/\D/g,"").slice(0,4))} placeholder="••••" className="mt-4 w-full text-center font-black text-[26px] tracking-[0.5em] border rounded-2xl px-3 py-3"/><button onClick={()=>{ if(supPinInput===supPin){ setSupUnlocked(true); loadAll(); } else setMsg("الرمز غلط."); }} className="w-full mt-3 bg-emerald-700 text-white py-3.5 rounded-xl font-black">دخول</button></section>}
  {view==="supervisor"&&supUnlocked&&<SupervisorPage trips={trips} bookings={bookings} setMsg={setMsg} reload={loadAll}/>}
  </main><footer className="max-w-6xl mx-auto px-4 pb-6 text-center text-[12px] text-slate-400">سيستم باص الجامعة • {SGU} • Supabase + Vercel</footer></div>;
}
