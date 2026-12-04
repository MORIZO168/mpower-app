// ===== ข้อมูลหลักของระบบ Proposal (Product Library) =====
// แก้ราคา/รับประกัน/ข้อความที่นี่ที่เดียว — ใบเสนอราคา ขอบเขต รับประกัน ROI ดึงจากไฟล์นี้ทั้งหมด

// รายละเอียดบริษัท: ใช้ตามเอกสารเดิม (ชื่อ/โลโก้แบรนด์ใหม่ MPower Solar แสดงบนหัวเอกสาร)
export const COMPANY = {
  brand: "MPower Solar",
  tagline: "OWN YOUR ENERGY.",
  legalName: "บริษัท เอ็มพาวเวอร์ เนเจอร์ เอเนอร์จี 168 จำกัด",
  address: "40/456 หมู่ 4 ตำบลคลองโยง อำเภอพุทธมณฑล นครปฐม 73170",
  phone: "099-629-9355",
  taxId: "0735569003146",
  branch: "สำนักงานใหญ่",
  signer: "นาย ณัฏฐ์ณธรณ์ จันทรจุติกุล",
  signerTitle: "กรรมการผู้มีอำนาจ",
};

// ราคาอุปกรณ์ Atmoce (บาท ไม่รวม VAT) — จาก Internal Configuration guideline V7Apr26, ชีต Price List
export const ATMOCE_PRICE = {
  "MI-1250": { desc: "Micro Inverter 1,250 W (รับประกัน 15 ปี)", price: 4750 },
  "MI-1250-P5": { desc: "ขยายรับประกัน Micro Inverter +5 ปี (รวม 20 ปี)", price: 880 },
  "MI-1250-P10": { desc: "ขยายรับประกัน Micro Inverter +10 ปี (รวม 25 ปี)", price: 1760 },
  "MC100L": { desc: "Single-phase M-Combiner Lite, PV 1 input", price: 10900 },
  "MC100": { desc: "Single-phase M-Combiner, PV 3 input", price: 15900 },
  "MC100T": { desc: "Three-phase M-Combiner, PV 2 input", price: 20900 },
  "MW-025013-A": { desc: "AC Cable 1.3 m, Three-terminal", price: 500 },
  "MW-025020-B0": { desc: "AC Extension Cable 2.0 m", price: 740 },
  "MT-04003-A": { desc: "Single-phase junction adapter 40A-3cores", price: 640 },
  "MT-03205-A": { desc: "Three-phase junction adapter 32A-5cores", price: 1050 },
  "MT-04002-2in1": { desc: "2in1 AC junction connector 40A-2cores", price: 850 },
  "MS-7K-U": { desc: "M-ELV Battery 7 kWh", price: 72900 },
  "MU100S": { desc: "Single-phase Backup Box", price: 15900 },
  "MU100T": { desc: "Three-phase Backup Box", price: 22900 },
};

// ค่าตั้งต้นการคิดราคา (แก้ได้ในหน้า input) — ตามชีต Resi_Mi-1250
export const PRICING_DEFAULTS = {
  panelBahtPerW: 5,        // ต้นทุนแผง Aiko ฿/W (ex VAT)
  laborBilledPerW: 10,     // ค่าแรง/งานติดตั้ง/BOS ที่ใช้เป็นฐานคิดราคาขาย ฿/W
  laborCostPerW: 6,        // ต้นทุนจริงค่าแรงซับ ฿/W (ใช้คำนวณกำไรสุทธิภายใน)
  marginPct: 25,           // markup บนต้นทุน
  vatRate: 0.07,
  roundTo: 100,            // ปัดราคารวม VAT ทีละ 100
};

// ===== Product Library =====
export const PANELS = {
  aiko665: {
    brand: "Aiko Solar", model: "ABC 3n72 665W", watt: 665,
    dims: "1.134 x 2.382 เมตร", areaM2: 1.134 * 2.382, weightKg: 28.4,
    tech: "N-Type ABC (Back Contact) Tier 1",
    productYears: 15,
    powerWarranty: "ไม่ต่ำกว่า 90% ในปีที่ 10 และไม่ต่ำกว่า 80% ในปีที่ 30",
    powerYears: 30,
  },
};

export const SYSTEMS = {
  atmoce: {
    id: "atmoce", label: "Atmoce Micro Inverter + M-ELV Battery",
    inverterBrand: "Atmoce", inverterModel: "Micro Inverter MI-1250",
    inverterBaseYears: 15, batteryModel: "Atmoce M-ELV 7 kWh", batteryYears: 10,
    mountYears: 10, monitoring: "Atmoce Cloud (แอปพลิเคชัน / Smartphone / TV)",
    highlights: [
      "ไมโครอินเวอร์เตอร์ ทำงานอิสระรายแผง ลดผลกระทบจากเงาบังและความเสียหายแบบลูกโซ่",
      "ผ่านการรับรองจากการไฟฟ้า PEA/MEA",
      "แบตเตอรี่ LFP พร้อมระบบ BMS ขยายเพิ่มได้ภายหลัง",
      "ดูผลการผลิตแบบเรียลไทม์ผ่านแอปพลิเคชัน",
    ],
  },
  // sigenergy: รอ price list ใหม่จากพี่มอส — เพิ่มที่นี่เมื่อได้รับ
};

export const COMMON_INCLUDED = [
  "ค่าแรงติดตั้ง ตรวจสอบ และทดสอบระบบก่อนใช้งาน",
  "อุปกรณ์ติดตามและแสดงผลการผลิตไฟฟ้า ผ่านระบบอินเทอร์เน็ต Cloud และ Smartphone",
  "ออกแบบ วาง Layout โครงการ และประเมินกำลังการผลิตด้วยโปรแกรม OpenSolar พร้อมจัดทำเอกสาร",
  "จัดทำเอกสาร ประสานงานและขออนุญาตการไฟฟ้า PEA/MEA (ออกแบบ คำนวณ และเซ็นรับรองแบบโดยสามัญวิศวกรไฟฟ้า)",
  "จัดทำเอกสาร ประสานงานและขออนุญาต กกพ.",
  "ค่าบริการดูแลและบำรุงรักษาระบบ (ล้างแผง 1 ครั้งต่อปี) ตลอดระยะเวลารับประกันงานติดตั้ง",
];

export const BOS_ITEMS = [
  `"Antai" PV Mounting Structure + Inverter Support`,
  `"Local" DC/AC Combiner Box, AC/DC Cable, Raceway & Grounding System`,
];

export const DEFAULT_TERMS = {
  installWarrantyYears: 3,
  paymentSteps: [
    { pct: 50, text: "งวดที่ 1 : มัดจำสินค้า ชำระภายใน 15 วันหลังลงนามในสัญญาหรือได้รับใบสั่งซื้อ" },
    { pct: 30, text: "งวดที่ 2 : ชำระภายใน 15 วัน หลังวางบิลตามรายการสินค้าที่ส่งเข้าหน้างาน" },
    { pct: 20, text: "งวดสุดท้าย : ชำระเมื่อมีการตรวจรับและส่งมอบงาน" },
  ],
  startCondition: "บริษัทจะเริ่มดำเนินการเมื่อลูกค้าชำระงวดที่ 1",
  buildDays: 15,
  buildNote: "นับจากวันที่เข้าเริ่มติดตั้ง ไม่นับรวมการขอรับบัตรส่งเสริม BOI (ถ้ามี), การขออนุญาตก่อสร้าง (อ.1), ใบอนุญาต รง.4 (ถ้ามี), ใบอนุญาตจากหน่วยงานราชการอื่น ๆ, วันหยุดนักขัตฤกษ์ เหตุสุดวิสัย และงานเพิ่ม",
  validDays: 30,
};
