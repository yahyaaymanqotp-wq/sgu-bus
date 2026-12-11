// Student page - QR فيه بيانات الطالب - من غير كود حجز
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { supabase, SGU } from "../lib/supabase";
import type { Student, Trip, Booking } from "../lib/types";
import { todayISO } from "../lib/utils";

type Props = {
  students?: Student[];
  trips?: Trip[];
  bookings?: Booking[];
  setBookings: (f: (p: Booking[]) => Booking[]) => void;
  setMsg: (m: string) => void;
  reload: () => Promise<void>;
};

export default function StudentPage(p: Props) {
  const students = p.students || [];
  const trips = p.trips || [];
  const bookings = p.bookings || [];
  const [code, setCode] = useState("");
  const [me, setMe] = useState<Student | null>(null);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [busy, setBusy] = useState(false);

  async function login(e: any) {
    e.preventDefault();
    const cleanCode = code.trim();
    if (!cleanCode) return p.setMsg("اكتب الكود.");
    let found = students.find((s) => String(s.code).trim() === cleanCode);
    if (!found) {
      const { data } = await supabase.from("students").select("*").eq("code", cleanCode).single();
      if (data) found = data as Student;
    }
    if (!found) return p.setMsg("الكود غلط، انسخه من صفحة صاحب الشركة.");
    setMe(found);
    const { data } = await supabase.from("bookings").select("*").eq("student_code", found.code).order("created_at", { ascending: false });
    if (data) setMyBookings(data as Booking[]);
    p.setMsg(`أهلاً ${found.name}`);
  }

  async function bookTrip(trip: Trip) {
    if (!me) return;
    if (busy) return;
    if ((me.balance || 0) <= 0) return p.setMsg("رصيدك خلص، كلم صاحب الشركة.");
    const today = todayISO();
    if (me.date_to && me.date_to < today) return p.setMsg("اشتراكك انتهى.");
    const already = bookings.find((b) => b.trip_id === trip.id && b.student_code === me.code && b.status !== "cancelled");
    if (already) return p.setMsg("انت حاجز الرحلة دي قبل كده.");
    const taken = bookings.filter((b) => b.trip_id === trip.id && b.status !== "cancelled").length;
    if (taken >= (trip.capacity || 28)) return p.setMsg("الباص اتملى.");
    setBusy(true);
    const val: any = {
      trip_id: trip.id,
      student_code: me.code,
      student_name: me.name,
      status: "booked",
      scanned: false,
      pickup: me.pickup,
      bus_number: trip.bus_number,
      date_label: trip.date_label,
      time: trip.time,
      kind: trip.kind,
    };
    const { data, error } = await supabase.from("bookings").insert(val).select().single();
    if (error) {
      p.setMsg("تعذر الحجز: " + error.message);
    } else {
      p.setBookings((prev) => [data, ...(prev || [])]);
      setMyBookings((prev) => [data, ...prev]);
      if (me.subscription?.includes("رحلات")) {
        const newBalance = Math.max(0, (me.balance || 0) - 1);
        await supabase.from("students").update({ balance: newBalance }).eq("id", me.id);
        setMe({ ...me, balance: newBalance });
      }
      p.setMsg("تم الحجز!");
    }
    setBusy(false);
  }

  async function cancelBooking(b: Booking) {
    if (!confirm("تلغي الحجز؟")) return;
    const { error } = await supabase.from("bookings").update({ status: "cancelled" }).eq("id", b.id);
    if (!error) {
      p.setBookings((prev) => (prev || []).map((x) => (x.id === b.id ? { ...x, status: "cancelled" } : x)));
      setMyBookings((prev) => prev.map((x) => (x.id === b.id ? { ...x, status: "cancelled" } : x)));
      p.setMsg("تم إلغاء الحجز.");
    }
  }

  if (!me) {
    return (
      <div className="mt-4 max-w-md mx-auto bg-white rounded-3xl border p-5">
        <h2 className="font-black text-xl text-center">دخول الطالب - {SGU}</h2>
        <form onSubmit={login} className="mt-4">
          <label className="font-bold text-sm">كود الطالب</label>
          <input value={code} onChange={(e) => setCode(e.target.value.trim())} placeholder="انسخ الكود زي ما هو" className="mt-1 w-full border rounded-xl px-3 py-3 text-center font-black text-xl" />
          <button className="mt-3 w-full bg-blue-900 text-white py-3.5 rounded-xl font-black">دخول</button>
        </form>
      </div>
    );
  }

  // ده اللي جوه الـ QR - بيانات الطالب كاملة
  const qrData = JSON.stringify({
    code: me.code,
    name: me.name,
    college: me.college,
    year: me.year,
    pickup: me.pickup,
    subscription: me.subscription,
    paid: me.paid,
    balance: me.balance,
    date_from: me.date_from,
    date_to: me.date_to,
  });

  return (
    <div className="mt-4 space-y-4">
      <div className="bg-white rounded-3xl border p-4 text-center">
        <b className="text-lg">{me.name}</b>
        <p className="text-sm text-slate-500">{me.college} • {me.subscription} • باقي {me.balance}</p>
        <p className="text-sm text-slate-500">دفع {me.paid} ج • من {me.date_from || "—"} إلى {me.date_to || "—"} • {me.pickup}</p>
        {/* QR واحد ثابت للطالب - فيه كل بياناته */}
        <div className="mt-3 bg-white inline-block p-3 rounded-2xl border-2 border-dashed">
          <QRCodeSVG value={qrData} size={200} />
        </div>
        <p className="mt-2 font-black text-lg">كودك: {me.code}</p>
        <p className="text-xs text-slate-500">ورّي الـ QR ده للمشرف قبل ما تركب</p>
      </div>

      <h3 className="font-black text-lg">الرحلات المتاحة</h3>
      {trips.length === 0 && <p className="bg-amber-50 border p-3 rounded-xl font-bold text-sm">مفيش رحلات لسه.</p>}
      <div className="space-y-3">
        {trips.map((t) => {
          const taken = bookings.filter((b) => b.trip_id === t.id && b.status !== "cancelled").length;
          const isMine = myBookings.find((b) => b.trip_id === t.id && b.status !== "cancelled");
          return (
            <div key={t.id} className="bg-white border rounded-3xl p-4">
              <div className="flex justify-between"><b>باص {t.bus_number} • {t.kind} • {t.date_label} {t.time}</b><span className="text-xs font-bold">{taken}/{t.capacity} محجوز</span></div>
              <p className="text-sm text-slate-500">{t.pickup}</p>
              {isMine ? (
                <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                  <p className="font-black text-emerald-700">محجوز ✅</p>
                  <p className="text-xs font-bold mt-1">{isMine.scanned ? "✅ تم الركوب - اتسجل" : "⏳ لسه مركبتش"}</p>
                  <button onClick={() => cancelBooking(isMine)} className="mt-2 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg font-bold text-xs">إلغاء الحجز</button>
                </div>
              ) : (
                <button disabled={busy} onClick={() => bookTrip(t)} className="mt-3 w-full bg-gradient-to-l from-orange-500 to-amber-500 text-white py-3 rounded-xl font-black">احجز دلوقتي</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}