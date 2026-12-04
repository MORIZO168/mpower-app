// ===== Engine ประหยัดค่าไฟ + ROI 25 ปี =====
// ถอดจากชีต "Solar Savings"/"25-Year Cashflow" แล้วแก้ตรรกะ TOU ให้ตรงตารางจริง:
//   On Peak = จันทร์-ศุกร์ 09:00-22:00 ; Off Peak = 22:00-09:00 + เสาร์-อาทิตย์/วันหยุด
// peakModel: "weekday" (ค่าเริ่มต้น: คิดเสาร์-อาทิตย์เป็น Off Peak และ 08-09 น. เป็น Off Peak)
//            "legacy"  (วิธีเดิมในไฟล์ Excel: ทุกวัน, กลางวัน 08-17 เป็น On Peak ทั้งหมด)
import { DAYS, N } from "./format.js";

export const TARIFF_DEFAULTS = {
  mode: "TOU",            // "TOU" | "FLAT"
  onPeak: 5.7982,         // ฿/kWh (ก่อน Ft, VAT)
  offPeak: 2.6369,
  ft: 0.0972,             // ฿/kWh — ตรวจจากบิลล่าสุดของลูกค้า
  flatRate: 4.78,         // ฿/kWh รวม Ft+VAT (โหมด FLAT)
  serviceCharge: 312.24,  // ค่าบริการรายเดือน รวม VAT — ไม่ถูกลดด้วยโซลาร์
  vat: 0.07,
  peakModel: "weekday",
  weekdaysPerWeek: 5,
  dayWindowHours: 9,      // ช่วง "กลางวัน" 08:00-17:00
  dayOnPeakHours: 8,      // ในนั้น On Peak 09:00-17:00
  nightWindowHours: 15,   // ช่วง "กลางคืน" 17:00-08:00
  eveOnPeakHours: 5,      // 17:00-22:00
};
export const MODEL_DEFAULTS = { dodPct: 90, escalationPct: 1, degradationPct: 0.5, years: 25 };

export function computeSavings(raw = {}) {
  const t = { ...TARIFF_DEFAULTS, ...(raw.tariff || {}) };
  const m = { ...MODEL_DEFAULTS, ...(raw.model || {}) };
  const bill = N(raw.billMonthly);
  const dayPct = Math.min(100, Math.max(0, N(raw.dayPct))) / 100;
  const batt = Math.max(0, N(raw.batteryKwh));
  const price = N(raw.systemPrice);
  const prod = (raw.monthlyProd || []).map(N);
  if (prod.length !== 12) throw new Error("ต้องมีค่าผลผลิตรายเดือนครบ 12 เดือน");

  const legacy = t.peakModel === "legacy";
  const w = legacy ? 1 : t.weekdaysPerWeek / 7;
  const { onPeak: on, offPeak: off, ft } = t;
  const rDay = legacy ? on : w * ((t.dayOnPeakHours / t.dayWindowHours) * on + (1 - t.dayOnPeakHours / t.dayWindowHours) * off) + (1 - w) * off;
  const eveShare = t.eveOnPeakHours / t.nightWindowHours;
  const rNight = w * eveShare * on + (1 - w * eveShare) * off;
  const isTou = t.mode === "TOU";

  const energyBill = Math.max(0, bill - (isTou ? t.serviceCharge : 0));
  const blended = isTou ? (dayPct * rDay + (1 - dayPct) * rNight + ft) * (1 + t.vat) : t.flatRate;
  const dailyUse = blended ? energyBill / blended / 30 : 0;       // kWh/วัน
  const dayLoad = dailyUse * dayPct;
  const nightLoad = dailyUse - dayLoad;
  const eveLoad = nightLoad * eveShare;                            // โหลดช่วง 17-22 น. (วันทำงาน = On Peak)

  const months = prod.map((pm, i) => {
    const d = DAYS[i];
    const perDay = pm / d;
    const direct = Math.min(perDay, dayLoad);
    const surplus = Math.max(0, perDay - dayLoad);
    const charged = batt > 0 ? Math.min(surplus, batt) : 0;
    const discharged = Math.min(charged * (m.dodPct / 100), nightLoad);
    let savePerDay;
    if (isTou) {
      const dayVal = direct * (rDay + ft);
      const wkBatt = Math.min(discharged, eveLoad) * (on + ft) + Math.max(0, discharged - eveLoad) * (off + ft);
      const batVal = w * wkBatt + (1 - w) * discharged * (off + ft);
      savePerDay = (dayVal + batVal) * (1 + t.vat);
    } else {
      savePerDay = (direct + discharged) * t.flatRate;
    }
    const cap = (energyBill * d) / 30;
    const saving = Math.min(cap, savePerDay * d);
    return {
      month: i, days: d, prodKwh: pm, directPerDay: direct, chargedPerDay: charged, dischargedPerDay: discharged,
      exportKwh: Math.max(0, surplus - charged) * d, saving, billBefore: (bill * d) / 30,
    };
  });

  const year1 = months.reduce((s, x) => s + x.saving, 0);
  const annualProd = prod.reduce((a, b) => a + b, 0);
  const selfUseKwh = months.reduce((s, x) => s + (x.directPerDay + x.dischargedPerDay) * x.days, 0);
  const grow = (1 + m.escalationPct / 100) * (1 - m.degradationPct / 100);
  const startYear = N(raw.startYear) || new Date().getFullYear();
  const flow = [];
  let cum = 0, payback = null;
  for (let y = 1; y <= m.years; y++) {
    const s = year1 * Math.pow(grow, y - 1);
    const prev = cum; cum += s;
    if (payback === null && price > 0 && cum >= price) payback = y - 1 + (price - prev) / s;
    flow.push({ year: y, calYear: startYear + y - 1, saving: s, cumulative: cum, net: cum - price, rate: blended * Math.pow(1 + m.escalationPct / 100, y - 1) });
  }
  const afterYear1 = Math.max(0, bill * 12 - year1);
  return {
    assumptions: { ...t, ...m, rDay, rNight, blendedRate: blended, dailyUseKwh: dailyUse, dayLoad, nightLoad },
    months,
    year1: { saving: year1, avgMonthly: year1 / 12, billAfter: afterYear1 + (isTou ? t.serviceCharge * 12 : 0), pctSaved: bill ? year1 / (bill * 12) : 0, annualProd, selfUseKwh, selfUsePct: annualProd ? selfUseKwh / annualProd : 0 },
    flow,
    totals: { gross25: cum, net25: cum - price, payback, paybackSimple: year1 > 0 ? price / year1 : null },
  };
}
