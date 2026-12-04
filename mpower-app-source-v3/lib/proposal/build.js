// ประกอบ "ข้อมูลทั้งเล่ม" จาก input หน้าเดียว — หน้าเว็บและ PDF ใช้ฟังก์ชันเดียวกัน
import { COMPANY, PANELS, SYSTEMS, COMMON_INCLUDED, BOS_ITEMS, DEFAULT_TERMS } from "./catalog.js";
import { priceAtmoce } from "./pricing.js";
import { computeSavings } from "./savings.js";
import { N, thb } from "./format.js";

export const DEFAULT_INPUT = {
  customer: { name: "", address: "", phone: "", email: "", taxId: "" },
  doc: { quoteNo: "", projectNo: "", date: "", payment: "ตามเงื่อนไขการชำระเงิน", credit: "-", installType: "Solar Rooftop บนหลังคา" },
  system: { productId: "atmoce", panelId: "aiko665", panelCount: 14, phase: 3, batteryKwh: 14, backup: false, warrantyYears: 15 },
  price: { marginPct: 25, discount: 0, targetTotal: "", panelBahtPerW: 5, laborBilledPerW: 10, laborCostPerW: 6 },
  usage: { mode: "TOU", billMonthly: 9000, dayPct: 30, flatRate: 4.78, onPeak: 5.7982, offPeak: 2.6369, ft: 0.0972, serviceCharge: 312.24, escalationPct: 1, peakModel: "weekday" },
  monthlyProd: [1307, 1232, 1442, 1235, 1107, 1064, 1046, 978, 1053, 1096, 1240, 1307],
};

export function buildProposal(input) {
  const inp = {
    ...DEFAULT_INPUT, ...input,
    customer: { ...DEFAULT_INPUT.customer, ...(input.customer || {}) },
    doc: { ...DEFAULT_INPUT.doc, ...(input.doc || {}) },
    system: { ...DEFAULT_INPUT.system, ...(input.system || {}) },
    price: { ...DEFAULT_INPUT.price, ...(input.price || {}) },
    usage: { ...DEFAULT_INPUT.usage, ...(input.usage || {}) },
  };
  const panel = PANELS[inp.system.panelId] || PANELS.aiko665;
  const sys = SYSTEMS[inp.system.productId] || SYSTEMS.atmoce;

  const pr = priceAtmoce({
    panelW: panel.watt, panelCount: inp.system.panelCount, phase: inp.system.phase, batteryKwh: inp.system.batteryKwh,
    backup: inp.system.backup, warrantyYears: inp.system.warrantyYears, ...inp.price,
  });
  const u = inp.usage;
  const sv = computeSavings({
    billMonthly: u.billMonthly, dayPct: u.dayPct, batteryKwh: pr.spec.batteryKwh, systemPrice: pr.price.totalIncVat,
    monthlyProd: inp.monthlyProd, startYear: new Date().getFullYear(),
    tariff: { mode: u.mode, flatRate: N(u.flatRate), onPeak: N(u.onPeak), offPeak: N(u.offPeak), ft: N(u.ft), serviceCharge: N(u.serviceCharge), peakModel: u.peakModel },
    model: { escalationPct: N(u.escalationPct) },
  });

  const s = pr.spec;
  const dateStr = inp.doc.date || new Date().toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" });
  const hasBatt = s.batteryKwh > 0;
  const invYears = s.warrantyYears;

  // รายการหลักบนใบเสนอราคา (ชุดเดียว — ราคารวม ตามรูปแบบเดิมของ M Power)
  const items = [
    `แผงโซล่าเซลล์ (PV) "${panel.brand}" ${panel.model} จำนวน ${s.panelCount} แผง`,
    `${sys.inverterBrand} MicroInverter MI1250 ${s.inverters} เครื่อง`,
    ...(hasBatt ? [`${sys.batteryModel.replace(" 7 kWh", "")} 7 kWh x ${pr.spec.batteryQty} ea = ${s.batteryKwh} kWh`] : []),
    ...(s.backup ? [`${sys.inverterBrand} Backup Box (ใช้ไฟตอนไฟดับ)`] : []),
    ...BOS_ITEMS,
  ];
  const headline = `ค่าอุปกรณ์ระบบผลิตไฟฟ้าจากพลังงานแสงอาทิตย์ขนาด ${s.dcKwp.toFixed(2)} kWp${hasBatt ? ` พร้อมแบตเตอรี่ ${s.batteryKwh} kWh` : ""}`;

  const terms = DEFAULT_TERMS;
  const warranty = [
    `รับประกันแผงเซลล์แสงอาทิตย์เป็นเวลา ${panel.productYears} ปี โดยเจ้าของผลิตภัณฑ์ บริษัทเป็นผู้ประสานงานกับเจ้าของผลิตภัณฑ์เพื่อเปลี่ยนใหม่โดยไม่มีค่าใช้จ่าย หากมีความเสียหายอันเกิดจากตัวแผงที่ติดตั้งและใช้งานปกติ`,
    `รับประกันประสิทธิภาพแผงเซลล์แสงอาทิตย์เป็นเวลา ${panel.powerYears} ปี โดยเจ้าของผลิตภัณฑ์ มีประสิทธิภาพการผลิตไฟฟ้า${panel.powerWarranty}`,
    `รับประกันไมโครอินเวอร์เตอร์เป็นเวลา ${invYears} ปี โดยเจ้าของผลิตภัณฑ์ หากการทำงานผิดปกติในช่วงรับประกัน บริษัทเป็นผู้ประสานงานเพื่อเปลี่ยนเครื่องใหม่โดยไม่มีค่าใช้จ่าย`,
    ...(hasBatt ? [`รับประกันแบตเตอรี่เป็นเวลา ${sys.batteryYears} ปี โดยเจ้าของผลิตภัณฑ์ หากการทำงานผิดปกติในช่วงรับประกัน บริษัทเป็นผู้ประสานงานเพื่อเปลี่ยนเครื่องใหม่โดยไม่มีค่าใช้จ่าย`] : []),
    `รับประกันอลูมิเนียมซัพพอร์ตเม้าท์ติ้งเป็นเวลา ${sys.mountYears} ปี โดยเจ้าของผลิตภัณฑ์`,
    `บริษัทดูแลและรับประกันงานติดตั้งและการทำงานของระบบเป็นเวลา ${terms.installWarrantyYears} ปี หากการทำงานของระบบไม่เป็นไปตามเป้าหมาย บริษัทจะดำเนินการแก้ไขโดยไม่มีค่าใช้จ่าย`,
    `บริษัทดูแลรักษาระบบและทำความสะอาดแผง 1 ครั้งต่อปี ตรวจสอบและวัดค่าประสิทธิภาพของระบบ 1 ครั้งต่อปี (รอบเดียวกัน) เป็นเวลา ${terms.installWarrantyYears} ปี`,
    `ราคานี้รวมค่าธรรมเนียมในการขออนุญาตขนานไฟฟ้ากับการไฟฟ้านครหลวงหรือการไฟฟ้าส่วนภูมิภาค (MEA/PEA) แล้ว`,
    `เงื่อนไขการรับประกันอื่น ๆ เป็นไปตามที่บริษัทกำหนด`,
  ];

  const total = pr.price.totalIncVat;
  // ส่วนต่างจากการปัดเศษ (±~50 บาท) ไม่แสดงเป็น "ส่วนลด" — รวมเข้าราคาแสดง ให้ตัวเลขในเอกสารบวกลบลงตัว
  const showDiscount = pr.price.discount > 100;
  const shown = { list: showDiscount ? pr.price.listExVat : pr.price.netExVat, discount: showDiscount ? pr.price.discount : 0 };
  const payments = terms.paymentSteps.map((p) => ({ ...p, amount: Math.round((total * p.pct) / 100) }));

  const spec = [
    { title: "1. แผงโฟโตโวลเทอิก (Photovoltaic panel)", rows: [
      `ยี่ห้อ ${panel.brand} รุ่น ${panel.model} (${panel.tech}) จำนวน ${s.panelCount} แผง`,
      `ขนาดกำลังไฟฟ้า ${panel.watt} วัตต์ · ขนาด ${panel.dims} · น้ำหนัก ${panel.weightKg} กก./แผง`,
      `รับประกันผลิตภัณฑ์ ${panel.productYears} ปี · รับประกันกำลังผลิตเชิงเส้น ${panel.powerYears} ปี`,
      `พื้นที่ติดตั้งประมาณ ${(panel.areaM2 * s.panelCount).toFixed(1)} ตารางเมตร`,
    ]},
    { title: "2. ไมโครอินเวอร์เตอร์ (Micro Inverter)", rows: [
      `ยี่ห้อ ${sys.inverterBrand} รุ่น MI-1250 จำนวน ${s.inverters} เครื่อง (รวม ${s.acKw.toFixed(2)} kWac)`,
      `รับประกันจากผู้ผลิต ${invYears} ปี`, ...sys.highlights.slice(0, 2),
    ]},
    { title: s.phase === 3 ? "3. Three-phase Combiner" : "3. Single-phase Combiner", rows: [
      s.phase === 3 ? "ยี่ห้อ Atmoce MC100T พร้อมชุดเชื่อมต่ออินเทอร์เน็ต" : "ยี่ห้อ Atmoce M-Combiner พร้อมชุดเชื่อมต่ออินเทอร์เน็ต",
    ]},
    ...(hasBatt ? [{ title: `4. แบตเตอรี่ (Battery) ${pr.spec.batteryQty} เครื่อง`, rows: [
      `ยี่ห้อ ${sys.batteryModel} ความจุรวม ${s.batteryKwh} kWh พร้อมระบบ Battery Management System (BMS)`,
      `รับประกันจากผู้ผลิต ${sys.batteryYears} ปี`,
    ]}] : []),
    { title: `${hasBatt ? 5 : 4}. ตู้ไฟฟ้าและอุปกรณ์ป้องกันพื้นฐาน 1 ชุด`, rows: [
      "สายไฟฟ้า PV และ AC ตามมาตรฐาน วสท. หรือเทียบเท่า",
      "ชุดป้องกันไฟกระชากและฟ้าผ่า AC/DC, ชุดป้องกันไฟย้อน, DC/AC MCB",
      "รางไฟฟ้า Cable tray, ท่อเหล็ก IMC, Grounding system ติดตั้งตามมาตรฐานการไฟฟ้าและ วสท.",
    ]},
    { title: `${hasBatt ? 6 : 5}. อุปกรณ์ติดตั้งมาตรฐาน`, rows: [
      "ฐานตั้งสำหรับหลังคาเมทัลชีท/ซีเมนต์/ลอนคู่หรือพื้นสแลป, รางอลูมิเนียม 4.2 ม., ชุดยึดระหว่างแผงและมุมแผง, สายกราวด์, คลิปเก็บสายสแตนเลส",
    ]},
  ];

  return { shown, input: inp, company: COMPANY, panel, sys, pricing: pr, savings: sv, dateStr, headline, items, included: COMMON_INCLUDED, warranty, payments, terms, spec, summary: {
    kwp: s.dcKwp, batteryKwh: s.batteryKwh, total, perMonth: sv.year1.avgMonthly, perYear: sv.year1.saving, payback: sv.totals.payback, gross25: sv.totals.gross25, net25: sv.totals.net25, label: `${thb(s.dcKwp, 2)} kWp`,
  }};
}
