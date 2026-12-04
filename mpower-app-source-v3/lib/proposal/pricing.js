// ===== Engine คิดราคา Atmoce — ถอดจากชีต Resi_Mi-1250 (Internal Configuration guideline V7Apr26) =====
// ทุกตัวเลขในผลลัพธ์เป็นบาท ไม่รวม VAT เว้นแต่ระบุ
import { ATMOCE_PRICE, PRICING_DEFAULTS } from "./catalog.js";
import { N } from "./format.js";

const p = (sku) => ATMOCE_PRICE[sku].price;
const round2 = (x) => Math.round(x * 100) / 100;
const mround = (x, m) => Math.round(x / m) * m;

export function priceAtmoce(raw = {}) {
  const d = PRICING_DEFAULTS;
  const panelW = N(raw.panelW) || 665;
  const panelCount = Math.max(0, Math.round(N(raw.panelCount)));
  const phase = raw.phase === 1 ? 1 : 3;
  const batteryKwh = Math.max(0, N(raw.batteryKwh));
  const backup = !!raw.backup;
  const warrantyYears = [15, 20, 25].includes(N(raw.warrantyYears)) ? N(raw.warrantyYears) : 15;
  const panelBahtPerW = raw.panelBahtPerW === undefined || raw.panelBahtPerW === "" ? d.panelBahtPerW : N(raw.panelBahtPerW);
  const laborBilledPerW = raw.laborBilledPerW === undefined || raw.laborBilledPerW === "" ? d.laborBilledPerW : N(raw.laborBilledPerW);
  const laborCostPerW = raw.laborCostPerW === undefined || raw.laborCostPerW === "" ? d.laborCostPerW : N(raw.laborCostPerW);
  const marginPct = raw.marginPct === undefined || raw.marginPct === "" ? d.marginPct : N(raw.marginPct);
  const discount = N(raw.discount);                 // ส่วนลด ก่อน VAT
  const targetTotal = N(raw.targetTotal);           // ถ้ากรอก: ถอยหาส่วนลดให้ได้ราคารวม VAT เท่านี้
  const vatRate = d.vatRate;
  const warnings = [];

  const dcW = panelW * panelCount;
  const dcKwp = dcW / 1000;
  const inv = Math.ceil(panelCount / 2);            // MI-1250 รับ 2 แผง
  const acKw = (inv * 1250) / 1000;                 // ตามไฟล์ config: kWac = panels*1250/2/1000
  const dcAc = acKw ? dcKwp / acKw : 0;
  const battQty = Math.round(batteryKwh / 7);
  if (batteryKwh && Math.abs(batteryKwh - battQty * 7) > 0.01) warnings.push(`แบตเตอรี่ ${batteryKwh} kWh ไม่ใช่จำนวนเท่าของ 7 kWh — ปัดเป็น ${battQty} ก้อน (${battQty * 7} kWh)`);

  const lines = []; // { sku, desc, qty, unit }
  const add = (sku, qty, note) => { if (qty > 0) lines.push({ sku, desc: ATMOCE_PRICE[sku].desc, qty, unit: p(sku), note }); };

  add("MI-1250", inv);
  if (warrantyYears === 20) add("MI-1250-P5", inv);
  if (warrantyYears === 25) add("MI-1250-P10", inv);

  if (phase === 1) {
    add(inv < 5 ? "MC100L" : "MC100", 1);
    add("MT-04003-A", 1);
    // 2in1 junction สำหรับแบ่ง 2 สตริง
    const twoInOne = inv < 5 ? (inv > 9 ? 1 : 0) : (inv > 27 ? 3 : 0);
    add("MT-04002-2in1", twoInOne);
  } else {
    const combQty = Math.ceil(inv / 30);
    add("MC100T", combQty);
    const junc = inv < 13 ? 1 : inv < 25 ? 2 : 0;
    if (inv >= 25) warnings.push("MI-1250 ตั้งแต่ 25 ตัวขึ้นไป (3 เฟส) ไฟล์ config ให้ใช้ชุด C&I แทน — ต้องคิดราคาเอง");
    add("MT-03205-A", junc);
  }
  add("MW-025013-A", inv);
  // MW-025020-B0 (สายต่อยาว) ในไฟล์ config ไม่มีราคา → ไม่คิด; เพิ่มเองด้วย extraLines ถ้าจำเป็น
  add("MS-7K-U", battQty);
  if (backup) add(phase === 1 ? "MU100S" : "MU100T", 1);

  const extra = (raw.extraLines || [])
    .filter((x) => x && N(x.qty) > 0 && N(x.unit) !== 0)
    .map((x) => ({ sku: x.sku || "EXTRA", desc: x.desc || "รายการเพิ่มเติม", qty: N(x.qty), unit: N(x.unit), note: "รายการเพิ่มเอง" }));
  lines.push(...extra);
  lines.forEach((l) => { l.total = l.qty * l.unit; });

  const atmoceTotal = lines.reduce((s, l) => s + l.total, 0);
  const pvCost = panelBahtPerW * dcW;
  const laborBilled = laborBilledPerW * dcW;
  const laborCost = laborCostPerW * dcW;

  const baseCost = atmoceTotal + pvCost + laborBilled;          // ฐานคิดราคาขาย (E23)
  const markup = baseCost * (marginPct / 100);                  // E24
  const listExVat = baseCost + markup;                          // E25
  let disc = discount;
  let totalIncVat;
  if (targetTotal > 0) {
    totalIncVat = targetTotal;
    disc = listExVat - totalIncVat / (1 + vatRate);
  } else {
    totalIncVat = mround((listExVat - discount) * (1 + vatRate), d.roundTo);
  }
  const netExVat = round2(totalIncVat / (1 + vatRate));         // E27
  const vat = round2(totalIncVat - netExVat);                   // E28
  const shownDiscount = round2(listExVat - netExVat);           // E26

  const realCost = atmoceTotal + pvCost + laborCost;            // F30 ต้นทุนจริง
  const profit = round2(netExVat - realCost);

  return {
    spec: { panelW, panelCount, phase, dcKwp: round2(dcKwp), acKw: round2(acKw), dcAc: round2(dcAc), inverters: inv, batteryKwh: battQty * 7, batteryQty: battQty, backup, warrantyYears },
    lines, atmoceTotal,
    cost: { pvCost, laborBilled, laborCost, baseCost, realCost },
    price: { listExVat: round2(listExVat), markup: round2(markup), discount: shownDiscount, netExVat, vat, totalIncVat, perWatt: dcW ? round2(totalIncVat / dcW) : 0, vatRate },
    internal: { profit, profitPct: netExVat ? profit / netExVat : 0, markupPct: marginPct },
    warnings,
  };
}
