// POST /api/survey — บันทึกผลสำรวจหน้างาน: ผูก/สร้าง A-Card + สร้างงาน (jobs) ที่มีข้อมูลสำรวจครบ
// คืน { ok, jobId, acardId } แล้วหน้าเว็บอัปโหลดรูปต่อที่ /api/survey/photo
import { isConfigured, getRows, appendRow, updateRow } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const pad = (n, w = 3) => String(n).padStart(w, "0");
const ymd = (d = new Date()) => {
  const t = new Date(d.getTime() + 7 * 3600e3); // เวลาไทย
  return { y: t.getUTCFullYear(), m: pad(t.getUTCMonth() + 1, 2), d: pad(t.getUTCDate(), 2) };
};
const num = (v) => (v === "" || v == null || isNaN(Number(v)) ? "" : Number(v));

export async function POST(req) {
  if (!isConfigured()) return Response.json({ error: "ยังไม่ได้ตั้ง env ของ Supabase" }, { status: 400 });
  try {
    const b = await req.json();
    const f = b.fields || {};
    if (!String(f.customer || "").trim()) return Response.json({ error: "ต้องมีชื่อลูกค้า" }, { status: 400 });

    const t = ymd();
    let acardId = b.acardId || "";

    // 1) A-Card: ใช้ของเดิมถ้าเลือกมา ไม่งั้นสร้างใหม่
    if (!acardId) {
      const { rows } = await getRows("A-Card");
      const pre = `AC-${t.y}${t.m}-`;
      const n = rows.filter((r) => String(r.ACard_ID).startsWith(pre)).length + 1;
      acardId = pre + pad(n);
      await appendRow("A-Card", {
        ACard_ID: acardId, Date: `${t.y}-${t.m}-${t.d}`, Customer_Name: f.customer, Phone_LINE: f.phone,
        Source: "สำรวจหน้างาน", Province: f.province, Monthly_Bill_THB: num(f.bill), Status: "สำรวจแล้ว",
      }, { required: ["Customer_Name"] });
    } else {
      await updateRow("A-Card", "ACard_ID", acardId, { Status: "สำรวจแล้ว", Next_Action: "ออกใบเสนอราคา" });
    }

    // 2) Job: เลขงาน JOB-YYYYMM-NNN
    const { rows: jobs } = await getRows("Jobs");
    const jpre = `JOB-${t.y}${t.m}-`;
    const jn = jobs.filter((r) => String(r.Job_ID).startsWith(jpre)).length + 1;
    const jobId = jpre + pad(jn);

    const meter = String(f.meterSize || "");
    const phase = meter.startsWith("3") || meter.startsWith("TOU 3") ? "3 เฟส" : meter.startsWith("1") || meter.startsWith("TOU 1") ? "1 เฟส" : "";

    await appendRow("Jobs", {
      Job_ID: jobId, Job_Type: "ติดตั้งโซลาร์", ACard_ID: acardId, Customer_Name: f.customer, Province: f.province,
      Phase: phase, Handover_Status: "สำรวจแล้ว",
      Survey_Date: `${t.y}-${t.m}-${t.d}`, Survey_By: f.surveyBy, Phone_LINE: f.phone, GPS: f.gps, Address: f.address,
      Building_Type: f.buildingType, Utility: f.utility, Meter_Size: meter, Roof_Type: f.roofType,
      Roof_Direction: f.roofDirection, Roof_Tilt: f.roofTilt, Bill_Monthly_THB: num(f.bill), Units_Monthly_kWh: num(f.units),
      DC_Cable_m: num(f.dcCable), AC_Cable_m: num(f.acCable), MDB_to_Meter_m: num(f.mdbToMeter),
      Inverter_Spot: f.inverterSpot, Battery_Spot: f.batterySpot, Grounding: f.grounding, Ground_Note: f.groundNote,
      Main_Breaker_A: num(f.mainBreaker), MDB_Free_Slots: num(f.freeSlots), Floors: f.floors, Site_Access: f.access,
      Shading: f.shading, WiFi: f.wifi, Site_Contact: f.siteContact, Survey_Note: f.note,
    }, { required: ["Job_ID"] });

    return Response.json({ ok: true, jobId, acardId });
  } catch (e) {
    return Response.json({ error: String(e.message || e).slice(0, 300) }, { status: 502 });
  }
}
