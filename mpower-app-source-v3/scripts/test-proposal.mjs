// ทดสอบ engine เทียบไฟล์ตัวอย่าง "Atmoce 9.3 kW Battery 14 Ongrid" — รัน: node scripts/test-proposal.mjs
import assert from "node:assert/strict";
import { priceAtmoce } from "../lib/proposal/pricing.js";
import { computeSavings } from "../lib/proposal/savings.js";
import { bahtText } from "../lib/proposal/format.js";

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, want ${b}`);

// 1) ราคา — ไฟล์ตัวอย่าง: 14 แผง 665W, 3 เฟส, แบต 14 kWh, ขายสุทธิ 448,500 รวม VAT
const pr = priceAtmoce({ panelW: 665, panelCount: 14, phase: 3, batteryKwh: 14, discount: 11000 });
console.log("Atmoce BOM total", pr.atmoceTotal, "| list ex VAT", pr.price.listExVat, "| total inc VAT", pr.price.totalIncVat, "| net ex VAT", pr.price.netExVat, "| profit", pr.internal.profit, (pr.internal.profitPct * 100).toFixed(1) + "%");
assert.equal(pr.atmoceTotal, 204500);
assert.equal(pr.price.totalIncVat, 448500);
close(pr.price.netExVat, 419158.88, 0.005, "net ex VAT (เสนอราคา!N38)");
close(pr.cost.realCost, 306910, 0.01, "ต้นทุนจริง");
const pt = priceAtmoce({ panelW: 665, panelCount: 14, phase: 3, batteryKwh: 14, targetTotal: 448500 });
assert.equal(pt.price.totalIncVat, 448500);
assert.equal(bahtText(448500), "สี่แสนสี่หมื่นแปดพันห้าร้อยบาทถ้วน");

// 2) ประหยัดค่าไฟ — วิธีเดิม (legacy, ไม่หักค่าบริการ) ต้องได้ตัวเลขเดียวกับ Excel
const prod = [1307, 1232, 1442, 1235, 1107, 1064, 1046, 978, 1053, 1096, 1240, 1307];
const base = { billMonthly: 9000, dayPct: 30, batteryKwh: 14, systemPrice: 448500, monthlyProd: prod, startYear: 2026 };
const lg = computeSavings({ ...base, tariff: { peakModel: "legacy", serviceCharge: 0 }, model: { escalationPct: 1 } });
console.log("legacy  year1", lg.year1.saving.toFixed(2), "gross25", lg.totals.gross25.toFixed(2), "simple payback", lg.totals.paybackSimple.toFixed(3));
close(lg.year1.saving, 72564.31, 0.01, "ประหยัด/ปี (Solar Savings!H33)");
close(lg.totals.gross25, 1926068.90, 0.5, "ประหยัดสะสม 25 ปี (Cashflow!F29)");
close(lg.totals.paybackSimple, 6.1807, 0.001, "คืนทุนแบบเดิม (H36)");

// 3) โมเดลใหม่ (weekday) — แสดงส่วนต่างเทียบวิธีเดิม
const nw = computeSavings(base);
console.log("weekday year1", nw.year1.saving.toFixed(2), "avg/mo", nw.year1.avgMonthly.toFixed(0), "payback", nw.totals.payback?.toFixed(2), "gross25", nw.totals.gross25.toFixed(0), "net25", nw.totals.net25.toFixed(0));
console.log("diff vs legacy", ((nw.year1.saving / lg.year1.saving - 1) * 100).toFixed(1) + "%");
assert.ok(nw.year1.saving < lg.year1.saving);
console.log("ALL OK");

// 4) build รวมทั้งเล่ม
import { buildProposal } from "../lib/proposal/build.js";
const b = buildProposal({ customer: { name: "คุณ โต้ง" }, price: { discount: 11000 } });
assert.equal(b.summary.total, 448500);
assert.ok(b.warranty.length >= 8 && b.items.length >= 5);
console.log("build OK:", b.headline, "| payback", b.summary.payback.toFixed(2));

// 5) กรณีอื่น: 1 เฟส ไม่มีแบต, ขยายประกัน 25 ปี, ราคาเป้าหมาย
const s1 = priceAtmoce({ panelCount: 8, phase: 1, batteryKwh: 0, warrantyYears: 25 });
const names = s1.lines.map((l) => l.sku).join(",");
console.log("1-phase 8 panels:", names, "| total", s1.price.totalIncVat);
assert.ok(names.includes("MC100L") && names.includes("MT-04003-A") && names.includes("MI-1250-P10") && !names.includes("MS-7K-U"));
const s2 = priceAtmoce({ panelCount: 30, phase: 3, batteryKwh: 21, backup: true });
assert.ok(s2.lines.some((l) => l.sku === "MU100T") && s2.spec.batteryQty === 3);
const s3 = priceAtmoce({ panelCount: 14, phase: 3, batteryKwh: 14, targetTotal: 440000 });
assert.equal(s3.price.totalIncVat, 440000);
const noBatt = computeSavings({ ...base, batteryKwh: 0 });
assert.ok(noBatt.year1.saving < nw.year1.saving, "แบตต้องเพิ่มการประหยัด");
const flat = computeSavings({ ...base, tariff: { mode: "FLAT", flatRate: 4.78 } });
console.log("flat year1", flat.year1.saving.toFixed(0), "| noBatt TOU", noBatt.year1.saving.toFixed(0));
console.log("SCENARIOS OK");
