// ตัวช่วยจัดรูปแบบ — ใช้ร่วมกันทั้งหน้าเว็บและ PDF
export const N = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
export const thb = (n, d = 0) =>
  N(n).toLocaleString("th-TH", { minimumFractionDigits: d, maximumFractionDigits: d });
export const MONTHS_TH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const DIGITS = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
const PLACES = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน"];
function readGroup(s) {
  let out = ""; const len = s.length;
  for (let i = 0; i < len; i++) {
    const d = +s[i]; const p = len - 1 - i;
    if (d === 0) continue;
    if (p === 1 && d === 1) out += "สิบ";
    else if (p === 1 && d === 2) out += "ยี่สิบ";
    else if (p === 0 && d === 1 && len > 1) out += "เอ็ด";
    else out += DIGITS[d] + PLACES[p];
  }
  return out;
}
function readInt(s) {
  if (s === "0") return "ศูนย์";
  const groups = [];
  while (s.length > 6) { groups.unshift(s.slice(-6)); s = s.slice(0, -6); }
  groups.unshift(s);
  let out = "";
  for (let g = 0; g < groups.length; g++) {
    const part = readGroup(groups[g].replace(/^0+/, "") || "0");
    if (part && part !== "ศูนย์") out += part;
    if (g < groups.length - 1) out += "ล้าน";
  }
  return out || "ศูนย์";
}
export function bahtText(amount) {
  amount = Math.round(N(amount) * 100) / 100;
  const whole = Math.floor(amount);
  const satang = Math.round((amount - whole) * 100);
  let t = readInt(String(whole)) + "บาท";
  t += satang === 0 ? "ถ้วน" : readGroup(String(satang).padStart(2, "0")) + "สตางค์";
  return t;
}
