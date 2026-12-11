// Supervisor - سكان QR الطالب - بيطلع يركب ولا لأ + بياناته
import { useState, useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { supabase } from "../lib/supabase";

export default function SupervisorPage({ setMsg }: { setMsg: (m: string) => void }) {
  const [manualCode, setManualCode] = useState("");
  const [result, setResult] = useState<any>(null);
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const scannerRef = useRef<any>(null);

  async function checkStudent(studentCode: string, qrInfo: any = null) {
    const clean = String(studentCode).trim();
    if (!clean) return;
    setBusy(true);
    setResult(null);

    // هات الطالب من Supabase - بيانات حقيقية مش من الـ QR بس
    const { data: student } = await supabase.from("students").select("*").eq("code", clean).single() as any;

    if (!student) {
      setResult({ status: "not_found", code: clean });
      setBusy(false);
      return;
    }

    // هات حجوزاته
    const { data: allBookings } = await supabase.from("bookings").select("*").eq("student_code", clean).order("created_at", { ascending: false }) as any;
    const activeBooking = (allBookings || []).find((b: any) => b.status !== "cancelled");
    const today = new Date().toISOString().slice(0, 10);
    const isPaid = (student.balance > 0) && (!student.date_to || student.date_to >= today);
    const isBooked = !!activeBooking;
    const alreadyBoarded = activeBooking?.scanned === true;
    const canBoard = isPaid && isBooked && !alreadyBoarded;

    setResult({
      status: "found",
      student,
      booking: activeBooking,
      allBookings: allBookings || [],
      isPaid,
      isBooked,
      alreadyBoarded,
      canBoard,
      qrInfo,
    });
    setBusy(false);
  }

  // دي اللي بتتفك من الـ QR
  async function handleScan(decodedText: string) {
    try {
      const parsed = JSON.parse(decodedText);
      // لو الـ QR فيه بيانات الطالب
      if (parsed && parsed.code) {
        await checkStudent(parsed.code, parsed);
        return;
      }
    } catch {}
    // لو الـ QR فيه كود بس
    await checkStudent(decodedText);
  }

  async function markBoarded() {
    if (!result?.booking) return;
    const { error } = await supabase.from("bookings").update({
      scanned: true,
      scanned_at: new Date().toLocaleString("ar-EG"),
      status: "boarded"
    }).eq("id", result.booking.id);
    if (!error) {
      setResult({ ...result, alreadyBoarded: true, canBoard: false });
      setMsg("تم تسجيل الركوب ✅");
    }
  }

  function startScan() {
    setScanning(true);
    setTimeout(() => {
      const scanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: 250 }, false);
      scannerRef.current = scanner;
      scanner.render(
        (decodedText) => {
          scanner.clear();
          setScanning(false);
          handleScan(decodedText);
        },
        () => {}
      );
    }, 100);
  }

  function stopScan() {
    scannerRef.current?.clear().catch(() => {});
    setScanning(false);
  }

  useEffect(() => { return () => { scannerRef.current?.clear().catch(() => {}); }; }, []);

  return (
    <div className="mt-4 space-y-4 max-w-lg mx-auto">
      <div className="bg-white rounded-3xl border p-5 text-center">
        <h2 className="font-black text-xl">سكان المشرف - تسجيل الركوب</h2>
        <p className="text-sm text-slate-500 mt-1">اعمل سكان لـ QR الطالب أو اكتب كوده</p>
        {!scanning ? (
          <button onClick={startScan} className="mt-4 w-full bg-blue-900 text-white py-3.5 rounded-xl font-black">📷 افتح الكاميرا وعمل سكان</button>
        ) : (
          <>
            <div id="qr-reader" className="mt-4"></div>
            <button onClick={stopScan} className="mt-2 w-full bg-red-50 text-red-600 py-3 rounded-xl font-black">اقفل الكاميرا</button>
          </>
        )}
        <div className="flex gap-2 mt-4">
          <input value={manualCode} onChange={(e) => setManualCode(e.target.value.trim())} placeholder="اكتب كود الطالب" className="flex-1 border rounded-xl px-3 py-3 text-center font-black text-lg" />
          <button disabled={busy} onClick={() => checkStudent(manualCode)} className="bg-emerald-600 text-white px-5 rounded-xl font-black">{busy ? "..." : "تحقق"}</button>
        </div>
      </div>

      {result?.status === "not_found" && (
        <div className="bg-red-50 border-2 border-red-300 rounded-3xl p-5 text-center">
          <p className="text-4xl">❌</p>
          <p className="font-black text-red-700 text-lg">الطالب مش موجود</p>
          <p className="text-sm text-slate-600">الكود {result.code} ملوش طالب - ميركبش</p>
        </div>
      )}

      {result?.status === "found" && (
        <div className={`rounded-3xl border-2 p-5 ${result.canBoard ? "bg-emerald-50 border-emerald-300" : "bg-amber-50 border-amber-300"}`}>
          <div className="text-center">
            <p className="text-4xl">{result.canBoard ? "✅" : result.alreadyBoarded ? "⚠️" : "⛔"}</p>
            <p className="font-black text-xl">{result.student.name}</p>
            <p className="text-sm text-slate-600">{result.student.college} • {result.student.year}</p>
            <p className="text-sm text-slate-600">كود الطالب: {result.student.code} • موبايل: {result.student.phone}</p>
          </div>

          <div className="mt-4 space-y-2 text-sm font-bold">
            <div className="flex justify-between bg-white rounded-xl px-3 py-2"><span>الحجز:</span><span className={result.isBooked ? "text-emerald-600" : "text-red-600"}>{result.isBooked ? `حاجز ✅ باص ${result.booking.bus_number} • ${result.booking.kind}` : "مش حاجز ❌"}</span></div>
            <div className="flex justify-between bg-white rounded-xl px-3 py-2"><span>الدفع:</span><span className={result.isPaid ? "text-emerald-600" : "text-red-600"}>{result.isPaid ? `دافع ${result.student.paid} ج ✅` : "مش دافع ❌"}</span></div>
            <div className="flex justify-between bg-white rounded-xl px-3 py-2"><span>الاشتراك:</span><span>{result.student.subscription} • باقي {result.student.balance}</span></div>
            <div className="flex justify-between bg-white rounded-xl px-3 py-2"><span>من / إلى:</span><span>{result.student.date_from || "—"} / {result.student.date_to || "—"}</span></div>
            <div className="flex justify-between bg-white rounded-xl px-3 py-2"><span>نقطة الركوب:</span><span>{result.student.pickup}</span></div>
            <div className="flex justify-between bg-white rounded-xl px-3 py-2"><span>الركوب:</span><span>{result.alreadyBoarded ? "ركب قبل كده ✅" : "لسه مركبش ⏳"}</span></div>
          </div>

          {result.canBoard && <button onClick={markBoarded} className="mt-4 w-full bg-emerald-600 text-white py-3.5 rounded-xl font-black text-base">✅ يركب - سجّل إنه ركب</button>}
          {result.alreadyBoarded && <p className="mt-3 text-center font-black text-amber-700">ركب قبل كده، مينفعش يركب مرتين</p>}
          {!result.isPaid && <p className="mt-3 text-center font-black text-red-600">⛔ ميركبش - مش دافع / اشتراكه خلص</p>}
          {!result.isBooked && <p className="mt-3 text-center font-black text-red-600">⛔ ميركبش - مش حاجز رحلة</p>}
        </div>
      )}
    </div>
  );
}