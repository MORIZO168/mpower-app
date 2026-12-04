"use client";
import { useState, useEffect, useMemo } from "react";

const BUILDING_TYPES = ["บ้านพักอาศัย", "ทาวน์เฮาส์ / ทาวน์โฮม", "อาคารพาณิชย์ / ตึกแถว", "ร้านค้า / ร้านอาหาร", "สำนักงาน", "โรงงาน", "โกดัง / คลังสินค้า", "ฟาร์ม / โรงเรือนเกษตร", "อื่นๆ"];
const UTILITIES = ["PEA — การไฟฟ้าส่วนภูมิภาค", "MEA — การไฟฟ้านครหลวง"];
const METERS = [
  "1 เฟส · 5(15) A — บ้านเล็ก",
  "1 เฟส · 15(45) A — บ้านทั่วไป",
  "1 เฟส · 30(100) A — บ้านใหญ่",
  "3 เฟส · 15(45) A",
  "3 เฟส · 30(100) A",
  "3 เฟส · 50(150) A",
  "3 เฟส · 200 A (CT)",
  "3 เฟส · 400 A (CT)",
  "TOU 1 เฟส · 30(100) A",
  "TOU 3 เฟส · 30(100) A",
  "TOU 3 เฟส · 50(150) A",
  "อื่นๆ / ยังไม่ทราบ",
];
const ROOFS = [
  "กระเบื้องลอนคู่ (CPAC)",
  "กระเบื้องลอนคู่ไฟเบอร์ซีเมนต์ (ตราช้าง)",
  "กระเบื้องคอนกรีต (ซีแพคโมเนีย)",
  "กระเบื้องดินเผา / เซรามิก",
  "กระเบื้องว่าว / สี่เหลี่ยม",
  "เมทัลชีท — ยิงสกรู",
  "เมทัลชีท — คลิปล็อค (ไม่เจาะรู)",
  "เมทัลชีท — ตะเข็บยืน (Standing seam)",
  "หลังคาคอนกรีต / ดาดฟ้า (Slab)",
  "ชิงเกิ้ลรูฟ (Asphalt shingle)",
  "หลังคาไวนิล / พรีม่า",
  "อื่นๆ (ระบุในหมายเหตุ)",
];

const PHOTO_CATS = [
  { k: "roof_all", label: "ภาพรวมหลังคา (ทุกด้าน)", req: true },
  { k: "roof_zone", label: "มุมหลังคาที่จะติดตั้ง (ใกล้)", req: true },
  { k: "roof_under", label: "โครงหลังคา / ใต้หลังคา (แป-จันทัน)", req: false },
  { k: "mdb", label: "ตู้ MDB / ตู้เมนไฟ (เปิดฝา)", req: true },
  { k: "main_breaker", label: "เมนเบรกเกอร์ + ช่องว่างในตู้", req: true },
  { k: "meter", label: "มิเตอร์ไฟฟ้า (เห็นเลขมิเตอร์)", req: true },
  { k: "inverter_spot", label: "จุดวางอินเวอร์เตอร์", req: false },
  { k: "cable_route", label: "เส้นทางเดินสาย DC/AC", req: false },
  { k: "roof_access", label: "ทางขึ้นหลังคา / จุดตั้งนั่งร้าน", req: false },
  { k: "bill", label: "บิลค่าไฟ 2–3 เดือนล่าสุด", req: true },
  { k: "surrounding", label: "สภาพแวดล้อม (เงา ต้นไม้ อาคารข้างเคียง)", req: false },
];

const inCls = "w-full px-3 py-2 border border-[#d2d2d7] rounded-lg text-sm bg-white";
const Lbl = ({ children }) => <label className="block text-[11px] text-[#6e6e73] mb-1">{children}</label>;

const DIRECTIONS = ["ใต้", "ตะวันตกเฉียงใต้", "ตะวันออกเฉียงใต้", "ตะวันตก", "ตะวันออก", "เหนือ", "หลายทิศ"];
const TILTS = ["แบน (ดาดฟ้า)", "5–10°", "11–20°", "21–30°", "มากกว่า 30°"];
const INV_SPOTS = ["ผนังในบ้าน (ในร่ม)", "โรงจอดรถ", "ระเบียง/ชายคา", "ห้องไฟฟ้า", "ผนังนอก (มีกันแดดฝน)"];
const GROUNDS = ["มี — ใช้ร่วมได้", "มี — แต่ต้องปักเพิ่ม", "ไม่มี — ต้องปักใหม่"];
const FLOORS = ["1 ชั้น", "2 ชั้น", "3 ชั้น", "มากกว่า 3 ชั้น"];
const ACCESS = ["รถเครนเข้าได้ถึงหน้างาน", "รถเข้าได้แต่ต้องแบกต่อ", "เข้าซอยแคบ/แบกไกล", "ต้องใช้นั่งร้าน/โรยตัว"];
const WIFIS = ["มี WiFi", "ใช้ซิม/4G", "ไม่มีเน็ต"];

const EMPTY = {
  customer: "", phone: "", gps: "", houseNo: "", moo: "", road: "", subdistrict: "", district: "", province: "", zip: "",
  buildingType: "", utility: "", meterSize: "", roofType: "", bill: "", units: "", roofDirection: "", roofTilt: "", note: "",
  dcCable: "", acCable: "", mdbToMeter: "", inverterSpot: "", batterySpot: "", grounding: "", groundNote: "",
  mainBreaker: "", freeSlots: "", floors: "", access: "", shading: "", wifi: "", siteContact: "", surveyBy: "",
};

// ย่อรูปก่อนอัป (Vercel รับ body ไม่เกิน ~4.5MB; รูปมือถือมักใหญ่กว่า)
async function shrink(file, max = 1600, q = 0.8) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", q));
    return blob || file;
  } catch { return file; }
}

export default function SurveyPage() {
  const [f, setF] = useState(EMPTY);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const [pinStatus, setPinStatus] = useState("");
  const [files, setFiles] = useState({}); // { key: File[] }
  const [leads, setLeads] = useState([]);
  const [acardId, setAcardId] = useState("");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(null); // { jobId, acardId, failed }

  useEffect(() => {
    fetch("/api/sheets?tab=A-Card").then((r) => r.json()).then((d) => setLeads(d.rows || [])).catch(() => {});
  }, []);

  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return leads.filter((r) => `${r.Customer_Name} ${r.Phone_LINE} ${r.ACard_ID}`.toLowerCase().includes(t)).slice(0, 6);
  }, [q, leads]);

  function pickLead(r) {
    setAcardId(r.ACard_ID); setQ("");
    setF((s) => ({ ...s, customer: r.Customer_Name || s.customer, phone: r.Phone_LINE || s.phone, province: r.Province || s.province, bill: r.Monthly_Bill_THB || s.bill }));
  }

  function dropPin() {
    setPinStatus("กำลังหาพิกัด…");
    if (!navigator.geolocation) { setPinStatus("อุปกรณ์ไม่รองรับ GPS"); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { setF((s) => ({ ...s, gps: `${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}` })); setPinStatus("ปักหมุดสำเร็จ ✓"); },
      () => setPinStatus("เข้าถึง GPS ไม่ได้ — วางลิงก์แผนที่แทนได้"),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
  const mapLink = f.gps ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.gps)}` : "";

  function onPick(k, list) {
    const arr = Array.from(list || []);
    if (!arr.length) return;
    setFiles((s) => ({ ...s, [k]: [...(s[k] || []), ...arr] }));
  }
  const count = (k) => (files[k] || []).length;
  const reqCats = PHOTO_CATS.filter((c) => c.req);
  const reqDone = reqCats.filter((c) => count(c.k)).length;
  const totalShots = Object.values(files).reduce((a, b) => a + b.length, 0);

  async function save() {
    setMsg("");
    const miss = [];
    if (!f.customer.trim()) miss.push("ชื่อลูกค้า");
    if (!f.meterSize) miss.push("ขนาดมิเตอร์/เฟส");
    if (!f.mainBreaker) miss.push("ขนาดเมนเบรกเกอร์");
    const missPhoto = reqCats.filter((c) => !count(c.k)).map((c) => c.label);
    if (miss.length || missPhoto.length) {
      setMsg("ยังขาด: " + [...miss, ...missPhoto.map((x) => "รูป" + x)].join(" · "));
      return;
    }
    setBusy("กำลังบันทึกข้อมูล…");
    try {
      const address = [f.houseNo, f.moo && `ม.${f.moo.replace(/^ม\.?/, "")}`, f.road, f.subdistrict && `ต.${f.subdistrict}`, f.district && `อ.${f.district}`, f.province && `จ.${f.province}`, f.zip].filter(Boolean).join(" ");
      const r = await fetch("/api/survey", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ acardId, fields: { ...f, address } }) });
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || "บันทึกไม่สำเร็จ");
      // อัปรูปทีละรูป
      const failed = [];
      let n = 0;
      for (const [k, list] of Object.entries(files)) {
        for (const file of list) {
          n++; setBusy(`กำลังอัปรูป ${n}/${totalShots}…`);
          try {
            const fd = new FormData();
            fd.append("jobId", d.jobId); fd.append("key", k); fd.append("file", await shrink(file), "photo.jpg");
            const pr = await fetch("/api/survey/photo", { method: "POST", body: fd });
            const pd = await pr.json();
            if (!pd.ok) failed.push(file.name);
          } catch { failed.push(file.name); }
        }
      }
      setDone({ jobId: d.jobId, acardId: d.acardId, failed });
    } catch (e) {
      setMsg("บันทึกไม่สำเร็จ: " + (e.message || e));
    }
    setBusy("");
  }

  const Sel = ({ k, opts, children }) => (
    <select className={inCls} value={f[k]} onChange={set(k)}><option value="">เลือก…</option>{opts.map((t) => <option key={t}>{t}</option>)}{children}</select>
  );
  const Txt = ({ k, ph, type }) => <input type={type || "text"} className={inCls} placeholder={ph} value={f[k]} onChange={set(k)} />;

  if (done) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <div className="card p-6 text-center">
          <div className="text-2xl mb-2">✓</div>
          <div className="text-lg font-bold text-[#1d1d1f]">บันทึกผลสำรวจแล้ว</div>
          <div className="text-sm text-[#6e6e73] mt-2">เลขงาน <b>{done.jobId}</b> · A-Card <b>{done.acardId}</b></div>
          {done.failed.length > 0 && <div className="text-sm text-[#b42318] mt-3">รูปที่อัปไม่สำเร็จ {done.failed.length} รูป ({done.failed.slice(0, 3).join(", ")}) — ถ่าย/อัปใหม่ในพอร์ทัลงานนี้</div>}
          <div className="flex gap-2 justify-center mt-5">
            <a href="/proposal/new" className="bg-[#B9ED3D] text-[#0E1F31] rounded-lg px-4 py-2 text-sm font-semibold">ไปทำใบเสนอราคา</a>
            <button onClick={() => { setF(EMPTY); setFiles({}); setAcardId(""); setDone(null); setMsg(""); }} className="border border-[#d2d2d7] rounded-lg px-4 py-2 text-sm">สำรวจหลังต่อไป</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold text-[#1d1d1f]">สำรวจหน้างาน</h1>
          <p className="text-sm text-[#6e6e73] mt-0.5">ผู้สำรวจกรอกเอง · ผูก A-Card · ข้อมูลเมนเบรกเกอร์/มิเตอร์ส่งต่อพอร์ทัลช่าง</p>
        </div>
        <span className="ml-auto pill pill-ok">{acardId ? `A-Card · ${acardId}` : "เลขงานออกเมื่อบันทึก"}</span>
      </div>

      <div className="card p-5 mb-4">
        <div className="font-semibold text-[#1d1d1f] mb-3">1) ข้อมูลลูกค้า</div>
        <div className="mb-3 relative">
          <Lbl>ค้นหาจาก A-Card (ชื่อ / เบอร์ / รหัส) — ถ้าเป็นลูกค้าใหม่ข้ามได้ ระบบสร้าง A-Card ให้</Lbl>
          <input className={inCls} placeholder="พิมพ์เพื่อค้นหา…" value={q} onChange={(e) => setQ(e.target.value)} />
          {matches.length > 0 && (
            <div className="absolute z-10 left-0 right-0 bg-white border border-[#d2d2d7] rounded-lg mt-1 shadow">
              {matches.map((r) => (
                <button key={r.ACard_ID} type="button" onClick={() => pickLead(r)} className="block w-full text-left px-3 py-2 text-sm hover:bg-[#f2f2f4]">
                  {r.Customer_Name} <span className="text-[#a1a1a6]">· {r.ACard_ID} · {r.Phone_LINE}</span>
                </button>
              ))}
            </div>
          )}
          {acardId && <div className="text-[11px] text-[#1a7d3a] mt-1">ผูกกับ {acardId} แล้ว · <button type="button" className="underline" onClick={() => setAcardId("")}>ยกเลิก</button></div>}
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <div><Lbl>ชื่อลูกค้า *</Lbl><Txt k="customer" ph="คุณ…" /></div>
          <div><Lbl>เบอร์โทร / LINE</Lbl><Txt k="phone" ph="08x-xxx-xxxx" /></div>
          <div><Lbl>ผู้สำรวจ</Lbl><Txt k="surveyBy" ph="ชื่อผู้สำรวจ" /></div>
        </div>
      </div>

      <div className="card p-5 mb-4">
        <div className="font-semibold text-[#1d1d1f] mb-1">2) พิกัดแผนที่ <span className="text-[11px] font-normal text-[#a1a1a6]">— สำหรับทีมช่างเดินทาง</span></div>
        <div className="flex flex-col sm:flex-row gap-2 mt-3">
          <button onClick={dropPin} type="button" className="bg-[#B9ED3D] text-[#0E1F31] rounded-lg px-4 py-2 text-sm font-semibold shrink-0">ปักหมุด (GPS มือถือ)</button>
          <input value={f.gps} onChange={set("gps")} className={inCls} placeholder="หรือวางพิกัด / ลิงก์ Google Maps" />
        </div>
        {pinStatus && <div className="text-[11px] text-[#6e6e73] mt-1.5">{pinStatus}</div>}
        {mapLink && <a href={mapLink} target="_blank" rel="noreferrer" className="inline-flex mt-2 text-[13px] text-[#0E1F31] font-medium">เปิดบนแผนที่ →</a>}
      </div>

      <div className="card p-5 mb-4">
        <div className="font-semibold text-[#1d1d1f] mb-1">3) ที่อยู่สำหรับเอกสาร <span className="text-[11px] font-normal text-[#a1a1a6]">— ใช้กรอกใบส่งมอบ / ขออนุญาต</span></div>
        <div className="grid md:grid-cols-3 gap-3 mt-3">
          <div><Lbl>บ้านเลขที่</Lbl><Txt k="houseNo" ph="เช่น 40/456" /></div>
          <div><Lbl>หมู่ที่ / หมู่บ้าน</Lbl><Txt k="moo" ph="หมู่ 4" /></div>
          <div><Lbl>ซอย / ถนน</Lbl><Txt k="road" /></div>
          <div><Lbl>ตำบล / แขวง</Lbl><Txt k="subdistrict" /></div>
          <div><Lbl>อำเภอ / เขต</Lbl><Txt k="district" /></div>
          <div><Lbl>จังหวัด</Lbl><Txt k="province" /></div>
          <div><Lbl>รหัสไปรษณีย์</Lbl><Txt k="zip" ph="73170" /></div>
        </div>
      </div>

      <div className="card p-5 mb-4">
        <div className="font-semibold text-[#1d1d1f] mb-3">4) ข้อมูลอาคาร + ไฟฟ้า</div>
        <div className="grid md:grid-cols-2 gap-3">
          <div><Lbl>ประเภทอาคาร</Lbl><Sel k="buildingType" opts={BUILDING_TYPES} /></div>
          <div><Lbl>การไฟฟ้า</Lbl><Sel k="utility" opts={UTILITIES} /></div>
          <div><Lbl>ขนาดมิเตอร์ / เฟส *</Lbl><Sel k="meterSize" opts={METERS} /></div>
          <div><Lbl>ประเภทหลังคา</Lbl><Sel k="roofType" opts={ROOFS} /></div>
          <div><Lbl>ค่าไฟเฉลี่ย/เดือน (บาท)</Lbl><Txt k="bill" type="number" ph="เช่น 4500" /></div>
          <div><Lbl>หน่วยใช้/เดือน (kWh)</Lbl><Txt k="units" type="number" ph="เช่น 1050" /></div>
          <div><Lbl>ทิศหลังคา</Lbl><Sel k="roofDirection" opts={DIRECTIONS} /></div>
          <div><Lbl>ความชันหลังคา</Lbl><Sel k="roofTilt" opts={TILTS} /></div>
        </div>
        <div className="mt-3"><Lbl>หมายเหตุเพิ่มเติม</Lbl><textarea className={`${inCls} min-h-[70px]`} placeholder="สภาพหลังคา สิ่งกีดขวาง เงา ระยะเดินสาย ฯลฯ" value={f.note} onChange={set("note")} /></div>
      </div>

      <div className="card p-5 mb-4">
        <div className="font-semibold text-[#1d1d1f] mb-3">5) เทคนิคหน้างาน <span className="text-[11px] font-normal text-[#a1a1a6]">— ช่างเห็นในพอร์ทัล ใช้คิดสาย/เบรกเกอร์/แผนติดตั้ง</span></div>
        <div className="grid md:grid-cols-3 gap-3">
          <div><Lbl>เมนเบรกเกอร์ (A) *</Lbl><Txt k="mainBreaker" type="number" ph="เช่น 100" /></div>
          <div><Lbl>ช่องว่างในตู้ MDB (ช่อง)</Lbl><Txt k="freeSlots" type="number" ph="เช่น 2" /></div>
          <div><Lbl>ระยะ ตู้ MDB → มิเตอร์ ม.</Lbl><Txt k="mdbToMeter" type="number" ph="เช่น 8" /></div>
          <div><Lbl>ความยาวสาย DC (แผง→อินเวอร์เตอร์) ม.</Lbl><Txt k="dcCable" type="number" ph="เช่น 25" /></div>
          <div><Lbl>ความยาวสาย AC (อินเวอร์เตอร์→ตู้ MDB) ม.</Lbl><Txt k="acCable" type="number" ph="เช่น 15" /></div>
          <div><Lbl>จุดวางอินเวอร์เตอร์</Lbl><Sel k="inverterSpot" opts={INV_SPOTS} /></div>
          <div><Lbl>จุดวางแบตเตอรี่ (ถ้ามี)</Lbl><Txt k="batterySpot" ph="เช่น ข้างอินเวอร์เตอร์ / ในร่ม ระบายอากาศ" /></div>
          <div><Lbl>มีระบบกราวด์เดิมไหม</Lbl><Sel k="grounding" opts={GROUNDS} /></div>
          <div><Lbl>ตำแหน่ง/ระยะปักกราวด์</Lbl><Txt k="groundNote" ph="เช่น ข้างตู้ MDB ~3 ม." /></div>
          <div><Lbl>ความสูงอาคาร / จำนวนชั้น</Lbl><Sel k="floors" opts={FLOORS} /></div>
          <div><Lbl>การเข้าถึง / รถเครน</Lbl><Sel k="access" opts={ACCESS} /></div>
          <div><Lbl>เงา/สิ่งกีดขวาง</Lbl><Txt k="shading" ph="เช่น ต้นไม้ทิศตะวันตก, ถังน้ำ" /></div>
          <div><Lbl>WiFi หน้างาน (สำหรับ monitoring)</Lbl><Sel k="wifi" opts={WIFIS} /></div>
          <div><Lbl>ผู้ติดต่อหน้างาน + เวลาเข้าได้</Lbl><Txt k="siteContact" ph="เช่น คุณเอก 09:00–17:00" /></div>
        </div>
      </div>

      <div className="card p-5 mb-4">
        <div className="flex items-center mb-1">
          <div className="font-semibold text-[#1d1d1f]">6) รูปหน้างาน <span className="text-[11px] font-normal text-[#a1a1a6]">— ถ่ายจากมือถือได้ทันที · แยกหมวดกันตกหล่น</span></div>
          <div className="ml-auto text-xs text-[#6e6e73]">จำเป็น <b className={reqDone === reqCats.length ? "text-[#1a7d3a]" : "text-[#0E1F31]"}>{reqDone}/{reqCats.length}</b> · รวม {totalShots} รูป</div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          {PHOTO_CATS.map((c) => {
            const n = count(c.k);
            return (
              <label key={c.k} className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${n ? "border-[#1a7d3a] bg-[#f2faf4]" : c.req ? "border-[#0E1F31] bg-[#fff8f1]" : "border-[#e2e2e7] bg-white"}`}>
                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { onPick(c.k, e.target.files); e.target.value = ""; }} />
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${n ? "bg-[#1a7d3a] text-white" : "bg-[#f0f0f2] text-[#6e6e73]"}`}>
                  {n ? "✓" : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" /><circle cx="12" cy="13" r="4" /></svg>}
                </span>
                <div className="min-w-0">
                  <div className="text-sm text-[#1d1d1f] leading-tight">{c.label} {c.req && <span className="text-[#0E1F31]">*</span>}</div>
                  <div className="text-[11px] text-[#a1a1a6]">{n ? `${n} รูป · แตะเพื่อเพิ่ม` : "แตะเพื่อถ่าย / เลือกจากอัลบั้ม"}</div>
                </div>
              </label>
            );
          })}
        </div>
        <div className="text-[11px] text-[#a1a1a6] mt-3">* หมวดที่มีดาว = จำเป็นต้องมีก่อนบันทึก</div>
      </div>

      {msg && <div className="text-sm text-[#b42318] mb-3">{msg}</div>}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <button onClick={save} disabled={!!busy} className="bg-[#1d1d1f] text-white rounded-lg px-6 py-2.5 text-sm font-semibold disabled:opacity-60">{busy || "บันทึกสำรวจ"}</button>
        <span className="text-xs text-[#a1a1a6]">บันทึกเป็นงานใหม่ในระบบ ผูก A-Card · รูปย่อขนาดอัตโนมัติก่อนอัป</span>
      </div>
    </div>
  );
}
