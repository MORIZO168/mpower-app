"use client";
import { useEffect, useMemo, useState } from "react";
import { buildProposal, DEFAULT_INPUT } from "@/lib/proposal/build";
import { MONTHS_TH, thb, N } from "@/lib/proposal/format";

const LS_KEY = "mpower_proposal_draft_v1";
const inCls = "w-full px-2.5 py-1.5 border border-[#cfd6dd] text-sm bg-white focus:outline-none focus:border-[#0E1F31]";

// คอมโพเนนต์อยู่ระดับ module (กัน input หลุดโฟกัสตอนพิมพ์)
function Field({ label, hint, children, span }) {
  return (
    <div className={span ? `col-span-${span}` : ""}>
      <label className="block text-[11px] text-[#5d6b79] mb-1">{label}</label>
      {children}
      {hint && <div className="text-[10px] text-[#8a97a4] mt-0.5">{hint}</div>}
    </div>
  );
}
function Section({ n, title, children, right }) {
  return (
    <div className="card p-5 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-6 h-6 bg-[#0E1F31] text-[#B9ED3D] flex items-center justify-center text-xs font-bold">{n}</span>
        <div className="font-bold text-[#0E1F31]">{title}</div>
        {right && <div className="ml-auto">{right}</div>}
      </div>
      {children}
    </div>
  );
}
function Kpi({ label, value, unit }) {
  return (
    <div className="bg-[#0E1F31] p-3">
      <div className="text-[11px] text-[#c9d3de]">{label}</div>
      <div className="text-xl font-bold text-[#B9ED3D]">{value}</div>
      <div className="text-[11px] text-[#c9d3de]">{unit}</div>
    </div>
  );
}

export default function NewProposalPage() {
  const [inp, setInp] = useState(DEFAULT_INPUT);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [pasteTxt, setPasteTxt] = useState("");
  const [showInternal, setShowInternal] = useState(false);
  const [showTariff, setShowTariff] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(LS_KEY); if (raw) setInp({ ...DEFAULT_INPUT, ...JSON.parse(raw) }); } catch (e) {}
  }, []);
  useEffect(() => { try { localStorage.setItem(LS_KEY, JSON.stringify(inp)); } catch (e) {} }, [inp]);

  const set = (grp, k, v) => setInp((p) => ({ ...p, [grp]: { ...p[grp], [k]: v } }));
  const setProd = (i, v) => setInp((p) => ({ ...p, monthlyProd: p.monthlyProd.map((x, j) => (j === i ? v : x)) }));

  const b = useMemo(() => {
    try { return buildProposal(inp); } catch (e) { return { error: String(e.message || e) }; }
  }, [inp]);

  const applyPaste = () => {
    const nums = pasteTxt.replace(/,/g, "").match(/-?\d+(\.\d+)?/g) || [];
    if (nums.length < 12) { setErr("ต้องวางตัวเลข 12 ค่า (ม.ค.–ธ.ค.) — ได้ " + nums.length + " ค่า"); return; }
    setErr(""); setInp((p) => ({ ...p, monthlyProd: nums.slice(0, 12).map(Number) })); setPasteTxt("");
  };

  const download = async () => {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/proposal/pdf", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input: inp }) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "สร้าง PDF ไม่สำเร็จ");
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `Proposal_${(inp.doc.quoteNo || "draft").replace(/[^\w.-]+/g, "_")}_${(inp.customer.name || "").replace(/\s+/g, "_")}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (e) { setErr(String(e.message || e)); } finally { setBusy(false); }
  };

  const reset = () => { if (confirm("ล้างข้อมูลทั้งหมดและเริ่มใบใหม่?")) setInp({ ...DEFAULT_INPUT, customer: { ...DEFAULT_INPUT.customer }, doc: { ...DEFAULT_INPUT.doc } }); };
  const text = (g, k, ph) => <input className={inCls} value={inp[g][k] ?? ""} placeholder={ph} onChange={(e) => set(g, k, e.target.value)} />;
  const num = (g, k, step) => <input type="number" inputMode="decimal" step={step} className={inCls} value={inp[g][k] ?? ""} onChange={(e) => set(g, k, e.target.value)} />;

  const ok = !b.error;
  const P = ok && b.pricing.price;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold text-[#0E1F31]">สร้างใบเสนอราคา + Proposal</h1>
          <p className="text-sm text-[#5d6b79] mt-0.5">กรอกหน้าเดียว → ราคา รับประกัน ขอบเขต ROI ออกครบทุกหน้า แล้วกดดาวน์โหลด PDF</p>
        </div>
        <div className="ml-auto flex gap-2">
          <button onClick={reset} className="px-3 py-2 text-sm border border-[#cfd6dd] bg-white text-[#0E1F31]">เริ่มใบใหม่</button>
          <button onClick={download} disabled={busy || !ok} className="px-4 py-2 text-sm font-semibold bg-[#B9ED3D] text-[#0E1F31] disabled:opacity-50">{busy ? "กำลังสร้าง…" : "ดาวน์โหลด PDF"}</button>
        </div>
      </div>
      {err && <div className="mb-4 p-3 bg-[#fdeaea] text-[#c0392b] text-sm">{err}</div>}
      {b.error && <div className="mb-4 p-3 bg-[#fdeaea] text-[#c0392b] text-sm">{b.error}</div>}

      <div className="grid lg:grid-cols-[1fr_340px] gap-5 items-start">
        <div>
          <Section n="1" title="ลูกค้าและเอกสาร">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <Field label="ชื่อลูกค้า">{text("customer", "name", "คุณ …")}</Field>
              <Field label="โทร">{text("customer", "phone")}</Field>
              <Field label="Email">{text("customer", "email")}</Field>
              <Field label="ที่อยู่" span={2}>{text("customer", "address")}</Field>
              <Field label="เลขผู้เสียภาษี (ถ้ามี)">{text("customer", "taxId")}</Field>
              <Field label="เลขที่ใบเสนอราคา">{text("doc", "quoteNo", "QT-2612-001")}</Field>
              <Field label="เลขที่โครงการ">{text("doc", "projectNo")}</Field>
              <Field label="วันที่ (เว้นว่าง = วันนี้)">{text("doc", "date")}</Field>
              <Field label="เงื่อนไขชำระ">{text("doc", "payment")}</Field>
              <Field label="เครดิต">{text("doc", "credit")}</Field>
              <Field label="ลักษณะการติดตั้ง" span={2}>{text("doc", "installType")}</Field>
            </div>
          </Section>

          <Section n="2" title="ระบบ (Atmoce + แผง Aiko 665W)">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Field label="จำนวนแผง (665 W)">{num("system", "panelCount", 2)}</Field>
              <Field label="เฟส"><select className={inCls} value={inp.system.phase} onChange={(e) => set("system", "phase", +e.target.value)}><option value={1}>1 เฟส</option><option value={3}>3 เฟส</option></select></Field>
              <Field label="แบตเตอรี่ (kWh)" hint="ก้อนละ 7 kWh · 0 = ไม่มีแบต">{num("system", "batteryKwh", 7)}</Field>
              <Field label="รับประกันไมโครอินเวอร์เตอร์"><select className={inCls} value={inp.system.warrantyYears} onChange={(e) => set("system", "warrantyYears", +e.target.value)}><option value={15}>15 ปี (มาตรฐาน)</option><option value={20}>20 ปี (+5)</option><option value={25}>25 ปี (+10)</option></select></Field>
            </div>
            <label className="flex items-center gap-2 text-sm mt-3"><input type="checkbox" className="w-4 h-4 accent-[#0E1F31]" checked={!!inp.system.backup} onChange={(e) => set("system", "backup", e.target.checked)} />ต้องการ Backup ตอนไฟดับ (Backup Box)</label>
            {ok && (
              <div className="grid grid-cols-4 gap-2 mt-4 text-center">
                {[["DC kWp", b.pricing.spec.dcKwp.toFixed(2)], ["AC kWac", b.pricing.spec.acKw.toFixed(2)], ["DC/AC", b.pricing.spec.dcAc.toFixed(2)], ["MI-1250", b.pricing.spec.inverters + " เครื่อง"]].map(([k, v]) => (
                  <div key={k} className="bg-[#F2F2F2] p-2"><div className="font-bold text-[#0E1F31]">{v}</div><div className="text-[10px] text-[#5d6b79]">{k}</div></div>
                ))}
              </div>
            )}
            {ok && b.pricing.warnings.map((w, i) => <div key={i} className="mt-2 text-xs text-[#b5651d]">⚠ {w}</div>)}
          </Section>

          <Section n="3" title="ราคาขาย" right={<button className="text-xs text-[#5d6b79] underline" onClick={() => setShowInternal(!showInternal)}>{showInternal ? "ซ่อน" : "ดู"}ต้นทุน/กำไร (ภายใน)</button>}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Field label="Markup บนต้นทุน (%)">{num("price", "marginPct", 1)}</Field>
              <Field label="ส่วนลด (฿ ก่อน VAT)">{num("price", "discount", 500)}</Field>
              <Field label="หรือกำหนดราคาสุทธิรวม VAT (฿)" hint="กรอกแล้วระบบถอยส่วนลดให้เอง" span={2}>{num("price", "targetTotal", 100)}</Field>
            </div>
            {ok && (
              <div className="mt-4 p-3 bg-[#F2F2F2] flex flex-wrap items-baseline gap-x-6 gap-y-1">
                <div><span className="text-xs text-[#5d6b79]">ราคาก่อนลด (ex VAT) </span><b>{thb(b.shown.list, 2)}</b></div>
                <div><span className="text-xs text-[#5d6b79]">ส่วนลด </span><b>{thb(b.shown.discount, 2)}</b></div>
                <div><span className="text-xs text-[#5d6b79]">รวม VAT </span><b className="text-lg text-[#0E1F31]">{thb(P.totalIncVat)}</b> <span className="text-xs text-[#5d6b79]">({thb(P.perWatt, 2)} ฿/W)</span></div>
              </div>
            )}
            {showInternal && ok && (
              <div className="mt-3 border border-dashed border-[#cfd6dd] p-3">
                <div className="text-xs font-semibold text-[#0E1F31] mb-2">ภายในเท่านั้น — ไม่ปรากฏใน PDF</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Field label="ต้นทุนแผง ฿/W">{num("price", "panelBahtPerW", 0.1)}</Field>
                  <Field label="ค่าแรง+BOS ที่ใช้ตั้งราคา ฿/W">{num("price", "laborBilledPerW", 0.5)}</Field>
                  <Field label="ต้นทุนช่างจริง ฿/W">{num("price", "laborCostPerW", 0.5)}</Field>
                  <div className="text-xs"><div className="text-[#5d6b79]">กำไรสุทธิ</div><div className="text-lg font-bold">{thb(b.pricing.internal.profit)} <span className="text-xs font-normal">({(b.pricing.internal.profitPct * 100).toFixed(1)}%)</span></div></div>
                </div>
                <table className="w-full text-[12px] mt-3">
                  <thead><tr className="text-left text-[#8a97a4]"><th>SKU</th><th className="text-right">จำนวน</th><th className="text-right">ราคา/หน่วย</th><th className="text-right">รวม</th></tr></thead>
                  <tbody>{b.pricing.lines.map((l, i) => (<tr key={i} className="border-t border-[#eef0f2]"><td className="py-1">{l.sku}<div className="text-[10px] text-[#8a97a4]">{l.desc}</div></td><td className="text-right">{l.qty}</td><td className="text-right">{thb(l.unit)}</td><td className="text-right">{thb(l.total)}</td></tr>))}
                    <tr className="border-t font-semibold"><td colSpan={3} className="py-1">รวมอุปกรณ์ Atmoce</td><td className="text-right">{thb(b.pricing.atmoceTotal)}</td></tr></tbody>
                </table>
              </div>
            )}
          </Section>

          <Section n="4" title="การใช้ไฟของลูกค้า" right={<button className="text-xs text-[#5d6b79] underline" onClick={() => setShowTariff(!showTariff)}>{showTariff ? "ซ่อน" : "ตั้งค่า"}อัตราค่าไฟ</button>}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Field label="รูปแบบอัตรา"><select className={inCls} value={inp.usage.mode} onChange={(e) => set("usage", "mode", e.target.value)}><option value="TOU">TOU (On/Off Peak)</option><option value="FLAT">อัตราเดียว (Flat)</option></select></Field>
              <Field label="ค่าไฟรวม/เดือน (฿)">{num("usage", "billMonthly", 100)}</Field>
              <Field label="% ใช้ไฟกลางวัน (08–17)" hint="บ้านว่างกลางวัน 20–30 · มีคนอยู่ 40–50 · อยู่ตลอด 60–70">{num("usage", "dayPct", 5)}</Field>
              <Field label="โหมดคำนวณ TOU"><select className={inCls} value={inp.usage.peakModel} onChange={(e) => set("usage", "peakModel", e.target.value)}><option value="weekday">ตามตารางจริง (จ–ศ 09–22)</option><option value="legacy">วิธีเดิมใน Excel (ทุกวัน)</option></select></Field>
            </div>
            {showTariff && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-3">
                <Field label="On Peak ฿/kWh">{num("usage", "onPeak", 0.01)}</Field>
                <Field label="Off Peak ฿/kWh">{num("usage", "offPeak", 0.01)}</Field>
                <Field label="Ft ฿/kWh">{num("usage", "ft", 0.0001)}</Field>
                <Field label="ค่าบริการ/เดือน (฿)">{num("usage", "serviceCharge", 1)}</Field>
                <Field label="Flat ฿/kWh">{num("usage", "flatRate", 0.01)}</Field>
                <Field label="ค่าไฟขึ้น %/ปี">{num("usage", "escalationPct", 0.5)}</Field>
              </div>
            )}
          </Section>

          <Section n="5" title="ผลผลิตรายเดือนจาก OpenSolar (kWh)">
            <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
              {inp.monthlyProd.map((v, i) => (
                <div key={i}><label className="block text-[10px] text-[#5d6b79]">{MONTHS_TH[i]}</label><input type="number" inputMode="decimal" className={inCls} value={v} onChange={(e) => setProd(i, e.target.value)} /></div>
              ))}
            </div>
            <div className="mt-3 flex gap-2 items-start">
              <textarea className={inCls + " h-14"} placeholder="วางตัวเลข 12 ค่าจาก OpenSolar/Excel (คั่นด้วยเว้นวรรค แท็บ หรือขึ้นบรรทัดใหม่) แล้วกด 'ใส่ค่า'" value={pasteTxt} onChange={(e) => setPasteTxt(e.target.value)} />
              <button onClick={applyPaste} className="px-3 py-2 text-sm border border-[#0E1F31] text-[#0E1F31] shrink-0">ใส่ค่า</button>
            </div>
            {ok && <div className="text-xs text-[#5d6b79] mt-2">รวมทั้งปี {thb(b.savings.year1.annualProd)} kWh · ผลิต {thb(b.savings.year1.annualProd / Math.max(1, b.pricing.spec.dcKwp))} kWh/kWp/ปี</div>}
          </Section>
        </div>

        <div className="lg:sticky lg:top-4 space-y-3">
          {ok && (
            <>
              <Kpi label="เงินลงทุน (รวม VAT)" value={thb(b.summary.total)} unit="บาท" />
              <div className="grid grid-cols-2 gap-3">
                <Kpi label="ประหยัด/เดือน" value={thb(b.summary.perMonth)} unit="บาท" />
                <Kpi label="คืนทุน" value={b.summary.payback ? b.summary.payback.toFixed(1) : "—"} unit="ปี" />
                <Kpi label="ประหยัดปีแรก" value={`${(b.savings.year1.pctSaved * 100).toFixed(0)}%`} unit="ของค่าไฟเดิม" />
                <Kpi label="สุทธิ 25 ปี" value={thb(b.summary.net25)} unit="บาท" />
              </div>
              <div className="card p-3 text-xs text-[#5d6b79]">
                ใช้ไฟประมาณ {b.savings.assumptions.dailyUseKwh.toFixed(1)} kWh/วัน · ใช้เองจากโซลาร์/แบต {(b.savings.year1.selfUsePct * 100).toFixed(0)}% ของที่ผลิต ส่วนเกินที่ส่งกริดไม่นับเป็นรายได้
              </div>
              {b.savings.year1.pctSaved > 0.85 && <div className="p-3 text-xs bg-[#fff2e6] text-[#b5651d]">ประหยัดสูงกว่า 85% ของค่าไฟเดิม — ตรวจ % ใช้ไฟกลางวันและค่าไฟที่กรอก ก่อนส่งลูกค้า</div>}
            </>
          )}
          <div className="text-[11px] text-[#8a97a4]">ข้อมูลที่กรอกถูกเก็บไว้ในเบราว์เซอร์นี้ชั่วคราว · PDF คำนวณใหม่ที่เซิร์ฟเวอร์ทุกครั้ง</div>
        </div>
      </div>
    </div>
  );
}
