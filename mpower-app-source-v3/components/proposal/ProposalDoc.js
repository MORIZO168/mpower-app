// เอกสาร Proposal PDF (react-pdf) — ฟอนต์ Prompt, สีแบรนด์ MPower Solar
import React from "react";
import path from "path";
import { Document, Page, Text as RText, View, Image, Svg, Rect, Line, StyleSheet, Font } from "@react-pdf/renderer";
import { thb, bahtText, MONTHS_TH } from "@/lib/proposal/format";

const F = (n) => path.join(process.cwd(), "public", "fonts", n);
Font.register({
  family: "Prompt",
  fonts: [
    { src: F("Prompt-Regular.ttf"), fontWeight: 400 },
    { src: F("Prompt-Medium.ttf"), fontWeight: 500 },
    { src: F("Prompt-SemiBold.ttf"), fontWeight: 600 },
    { src: F("Prompt-Bold.ttf"), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((w) => [w]);

// ข้อจำกัดของ react-pdf กับภาษาไทย: (1) ตัวสุดท้ายของสตริงหาย (เช่น "แผง" → "แผ") (2) ตัดบรรทัดกลางคำ
// แก้โดยตัดคำด้วย Intl.Segmenter("th") แล้วคั่นด้วย zero-width space (จุดตัดบรรทัดที่ปลอดภัย) และปิดท้ายด้วย ZWSP
const ZW = "\u200A";
const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : null;
const THAI = /[\u0E00-\u0E7F]/;
// เครื่องหมาย "-" จริงในเนื้อหาใช้ U+2011 (non-breaking hyphen) เพราะในไฟล์ฟอนต์ที่ฝังไว้ U+002D ถูกทำให้ว่าง
// เพื่อซ่อนขีดที่ react-pdf แทรกเองตอนตัดบรรทัดกลางคำ
const fixHy = (x) => x.replace(/-/g, "\u2011");
function cut(str) {
  str = fixHy(str);
  if (!seg || !THAI.test(str)) return str + ZW;
  return Array.from(seg.segment(str), (x) => x.segment).join(ZW) + ZW;
}
function zw(c) {
  if (typeof c === "string") return cut(c);
  if (typeof c === "number") return cut(String(c));
  if (Array.isArray(c)) {
    return c.map((x, i) => {
      if (typeof x === "string") return i === c.length - 1 || typeof c[i + 1] === "object" ? cut(x) : (THAI.test(x) && seg ? Array.from(seg.segment(fixHy(x)), (y) => y.segment).join(ZW) : fixHy(x));
      if (typeof x === "number") return fixHy(String(x));
      return x;
    }).map((x, i, a) => (i === a.length - 1 && typeof x === "string" && !x.endsWith(ZW) ? x + ZW : x));
  }
  return c;
}
const Text = ({ children, ...rest }) => <RText {...rest}>{children === undefined ? undefined : zw(children)}</RText>;

const C = { navy: "#0E1F31", lime: "#B9ED3D", grey: "#F2F2F2", steel: "#6F93B5", ink: "#1b2733", mute: "#5d6b79", line: "#d9dee3" };
const s = StyleSheet.create({
  page: { fontFamily: "Prompt", fontSize: 9.5, color: C.ink, paddingTop: 36, paddingBottom: 48, paddingHorizontal: 36, lineHeight: 1.45 },
  hdr: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: C.navy, marginBottom: 10 },
  brand: { fontSize: 17, fontWeight: 700, color: C.navy, letterSpacing: 0.5 },
  tag: { fontSize: 7.5, color: C.mute, letterSpacing: 2, marginTop: 1 },
  coName: { fontSize: 9, fontWeight: 600, textAlign: "right" },
  coSmall: { fontSize: 8, color: C.mute, textAlign: "right" },
  h1: { fontSize: 16, fontWeight: 700, color: C.navy, marginBottom: 6 },
  h2: { fontSize: 11, fontWeight: 700, color: C.navy, marginTop: 10, marginBottom: 4 },
  small: { fontSize: 8, color: C.mute },
  row: { flexDirection: "row" },
  box: { borderWidth: 1, borderColor: C.line, padding: 7 },
  th: { backgroundColor: C.navy, color: "#fff", fontWeight: 600, fontSize: 8.5, padding: 4 },
  td: { padding: 4, borderBottomWidth: 0.5, borderBottomColor: C.line },
  footer: { position: "absolute", bottom: 20, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: C.mute, borderTopWidth: 0.5, borderTopColor: C.line, paddingTop: 5 },
});

function Header({ co, logo, title }) {
  return (
    <View style={s.hdr} fixed>
      <View>
        {logo ? <Image src={logo} style={{ height: 30 }} /> : <Text style={s.brand}>{co.brand.toUpperCase()}</Text>}
        <Text style={s.tag}>{co.tagline}</Text>
      </View>
      <View>
        <Text style={s.coName}>{co.legalName}</Text>
        <Text style={s.coSmall}>{co.address}</Text>
        <Text style={s.coSmall}>โทร {co.phone} · เลขประจำตัวผู้เสียภาษี {co.taxId} ({co.branch})</Text>
      </View>
    </View>
  );
}
const Footer = ({ no }) => (
  <View style={s.footer} fixed>
    <Text>{no ? `เลขที่ ${no} · ` : ""}MPower Solar · OWN YOUR ENERGY.</Text>
    <Text render={({ pageNumber, totalPages }) => `หน้า ${pageNumber} / ${totalPages}`} />
  </View>
);

function Kpi({ label, value, unit }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.navy, padding: 9, marginRight: 6 }}>
      <Text style={{ color: "#c9d3de", fontSize: 8 }}>{label}</Text>
      <Text style={{ color: C.lime, fontSize: 16, fontWeight: 700 }}>{value}</Text>
      <Text style={{ color: "#c9d3de", fontSize: 8 }}>{unit}</Text>
    </View>
  );
}

function Bullets({ items, size = 9.5 }) {
  return items.map((t, i) => (
    <View key={i} style={{ flexDirection: "row", marginBottom: 2.5 }} wrap={false}>
      <Text style={{ width: 14, fontSize: size, color: C.navy, fontWeight: 700 }}>{i + 1}.</Text>
      <Text style={{ flex: 1, fontSize: size }}>{t}</Text>
    </View>
  ));
}

function CashflowChart({ flow, price }) {
  const W = 500, H = 130, pad = 22;
  const vals = flow.map((f) => f.net);
  const max = Math.max(...vals, 1), min = Math.min(...vals, -price);
  const range = max - min || 1;
  const bw = (W - pad) / flow.length;
  const y = (v) => ((max - v) / range) * (H - 18) + 4;
  return (
    <Svg width={W} height={H + 10} viewBox={`0 0 ${W} ${H + 10}`}>
      <Line x1={pad} y1={y(0)} x2={W} y2={y(0)} stroke={C.mute} strokeWidth={0.6} />
      {flow.map((f, i) => {
        const top = Math.min(y(f.net), y(0)), h = Math.abs(y(f.net) - y(0));
        return <Rect key={i} x={pad + i * bw + 1.5} y={top} width={bw - 3} height={Math.max(h, 0.5)} fill={f.net >= 0 ? C.navy : C.steel} />;
      })}
    </Svg>
  );
}

export default function ProposalDoc({ b, logo }) {
  const { company: co, input: inp, pricing: pr, savings: sv, summary: sm } = b;
  const cu = inp.customer, dc = inp.doc, no = dc.quoteNo;
  const P = pr.price;
  const yr = (n) => sv.flow[n - 1];
  const paybackTxt = sm.payback ? sm.payback.toFixed(1) : "—";
  const meta = (k, v) => (
    <View style={{ flexDirection: "row", marginBottom: 1.5 }}><Text style={{ width: 82, color: C.mute, fontSize: 8.5 }}>{k}</Text><Text style={{ flex: 1, fontSize: 9, fontWeight: 500 }}>{v || "-"}</Text></View>
  );
  const custBlock = (
    <View style={[s.row, { marginBottom: 8 }]}>
      <View style={{ flex: 1.4, paddingRight: 10 }}>
        {meta("ชื่อลูกค้า", cu.name)}{meta("ที่อยู่", cu.address)}{meta("โทร", cu.phone)}{meta("Email", cu.email)}{meta("เลขผู้เสียภาษี", cu.taxId)}
      </View>
      <View style={{ flex: 1 }}>
        {meta("เลขที่ใบเสนอราคา", no)}{meta("เลขที่โครงการ", dc.projectNo)}{meta("วันที่", b.dateStr)}{meta("เงื่อนไขชำระ", dc.payment)}{meta("เครดิต", dc.credit)}
      </View>
    </View>
  );

  return (
    <Document title={`Proposal ${no || ""} ${cu.name || ""}`.trim()} author="MPower Solar">
      {/* ===== 1) Executive Summary ===== */}
      <Page size="A4" style={s.page}>
        <Header co={co} logo={logo} />
        <Footer no={no} />
        <Text style={{ fontSize: 8.5, color: C.mute, letterSpacing: 2 }}>PROPOSAL</Text>
        <Text style={[s.h1, { fontSize: 20, marginTop: 2 }]}>ข้อเสนอระบบโซลาร์{sm.batteryKwh > 0 ? "พร้อมแบตเตอรี่" : ""}</Text>
        <Text style={{ fontSize: 11, marginBottom: 10 }}>เสนอ {cu.name || "-"} · {b.dateStr}</Text>
        <View style={[s.row, { marginBottom: 12 }]}>
          <Kpi label="ขนาดระบบ" value={thb(sm.kwp, 2)} unit={`kWp${sm.batteryKwh ? ` + แบต ${sm.batteryKwh} kWh` : ""}`} />
          <Kpi label="ประหยัดค่าไฟเฉลี่ย" value={thb(sm.perMonth)} unit="บาท/เดือน" />
          <Kpi label="ระยะเวลาคืนทุน" value={paybackTxt} unit="ปี" />
          <View style={{ flex: 1, backgroundColor: C.navy, padding: 9 }}>
            <Text style={{ color: "#c9d3de", fontSize: 8 }}>ประหยัดสะสม 25 ปี</Text>
            <Text style={{ color: C.lime, fontSize: 16, fontWeight: 700 }}>{thb(sm.gross25)}</Text>
            <Text style={{ color: "#c9d3de", fontSize: 8 }}>บาท (ก่อนหักเงินลงทุน)</Text>
          </View>
        </View>
        <View style={[s.box, { backgroundColor: C.grey, marginBottom: 8 }]}>
          <Text style={{ fontWeight: 700, color: C.navy, marginBottom: 3 }}>เงินลงทุน</Text>
          <Text style={{ fontSize: 17, fontWeight: 700, color: C.navy }}>{thb(sm.total)} บาท <Text style={{ fontSize: 9, fontWeight: 400 }}>(รวมภาษีมูลค่าเพิ่ม 7%)</Text></Text>
          <Text style={s.small}>{bahtText(sm.total)} · ประมาณ {thb(P.perWatt, 2)} บาท/วัตต์ (รวม VAT)</Text>
        </View>
        <Text style={s.h2}>องค์ประกอบของระบบ</Text>
        <Bullets items={b.items} />
        <Text style={s.h2}>สิ่งที่รวมอยู่ในราคา</Text>
        <Bullets items={b.included} size={9} />
        <Text style={s.h2}>จุดเด่นของระบบ</Text>
        <Bullets items={b.sys.highlights} size={9} />
        <Text style={[s.small, { marginTop: 10 }]}>
          ตัวเลขประหยัดค่าไฟและระยะเวลาคืนทุนเป็นค่าคาดการณ์จากการจำลองการผลิต (OpenSolar) และข้อมูลการใช้ไฟที่ลูกค้าให้ ไม่ใช่ผลรับประกัน ผลจริงขึ้นกับสภาพอากาศ พฤติกรรมการใช้ไฟ และอัตราค่าไฟในอนาคต
        </Text>
      </Page>

      {/* ===== 2) ใบเสนอราคา ===== */}
      <Page size="A4" style={s.page}>
        <Header co={co} logo={logo} />
        <Footer no={no} />
        <Text style={s.h1}>ใบเสนอราคา</Text>
        {custBlock}
        <View style={[s.row]}>
          <Text style={[s.th, { width: 30 }]}>ลำดับ</Text><Text style={[s.th, { flex: 1 }]}>รายละเอียด</Text>
          <Text style={[s.th, { width: 40, textAlign: "right" }]}>จำนวน</Text><Text style={[s.th, { width: 36 }]}>หน่วย</Text>
          <Text style={[s.th, { width: 78, textAlign: "right" }]}>จำนวนเงิน (บาท)</Text>
        </View>
        <View style={s.row} wrap={false}>
          <Text style={[s.td, { width: 30 }]} />
          <View style={[s.td, { flex: 1 }]}>
            <Text style={{ fontWeight: 600 }}>{b.headline}</Text>
            {b.items.map((t, i) => (<Text key={i} style={{ fontSize: 9, marginTop: 1.5 }}>{i + 1}. {t}</Text>))}
          </View>
          <Text style={[s.td, { width: 40, textAlign: "right" }]}>1</Text>
          <Text style={[s.td, { width: 36 }]}>ชุด</Text>
          <Text style={[s.td, { width: 78, textAlign: "right" }]}>{thb(b.shown.list, 2)}</Text>
        </View>
        <View style={s.row} wrap={false}>
          <Text style={[s.td, { width: 30 }]} />
          <View style={[s.td, { flex: 1 }]}>
            <Text style={{ fontWeight: 600 }}>ฟรี</Text>
            {b.included.map((t, i) => (<Text key={i} style={{ fontSize: 8.8, marginTop: 1.5 }}>{i + 1}. {t}</Text>))}
          </View>
          <Text style={[s.td, { width: 40 }]} /><Text style={[s.td, { width: 36 }]} /><Text style={[s.td, { width: 78 }]} />
        </View>
        <View style={{ alignItems: "flex-end", marginTop: 8 }} wrap={false}>
          {[
            ["ราคา", thb(b.shown.list, 2)],
            ...(b.shown.discount > 0 ? [["ส่วนลดพิเศษ", "-" + thb(b.shown.discount, 2)]] : []),
            ["รวมราคา", thb(P.netExVat, 2)],
            ["ภาษีมูลค่าเพิ่ม 7%", thb(P.vat, 2)],
          ].map(([k, v], i) => (
            <View key={i} style={[s.row, { width: 250, justifyContent: "space-between", paddingVertical: 2 }]}><Text>{k}</Text><Text>{v}</Text></View>
          ))}
          <View style={[s.row, { width: 250, justifyContent: "space-between", backgroundColor: C.navy, padding: 5, marginTop: 2 }]}>
            <Text style={{ color: "#fff", fontWeight: 600 }}>รวมราคาทั้งสิ้น</Text><Text style={{ color: C.lime, fontWeight: 700, fontSize: 11 }}>{thb(P.totalIncVat, 2)}</Text>
          </View>
        </View>
        <Text style={{ marginTop: 6, fontWeight: 600 }}>({bahtText(P.totalIncVat)})</Text>
        <Text style={[s.small, { marginTop: 4 }]}>ราคานี้มีผล {b.terms.validDays} วันนับจากวันที่เสนอราคา</Text>
        <View style={[s.row, { marginTop: 36 }]} wrap={false}>
          {[["สั่งซื้อโดย", ""], ["ผู้เสนอราคา", ""], ["ผู้มีอำนาจอนุมัติ", `(${co.signer})`]].map(([t, n], i) => (
            <View key={i} style={{ flex: 1, alignItems: "center" }}>
              <View style={{ width: 130, borderBottomWidth: 0.7, borderBottomColor: C.ink, height: 24 }} />
              <Text style={{ marginTop: 3, fontSize: 8.5 }}>{t}</Text>
              {n ? <Text style={{ fontSize: 8 }}>{n}</Text> : null}
              {i === 2 ? <Text style={{ fontSize: 8, color: C.mute }}>{co.signerTitle}</Text> : null}
              <Text style={{ fontSize: 8, color: C.mute, marginTop: 2 }}>วันที่ ____ / ____ / ______</Text>
            </View>
          ))}
        </View>
      </Page>

      {/* ===== 3) รับประกัน + เงื่อนไข ===== */}
      <Page size="A4" style={s.page}>
        <Header co={co} logo={logo} />
        <Footer no={no} />
        <Text style={s.h1}>การรับประกันและเงื่อนไข</Text>
        <Bullets items={b.warranty} />
        <Text style={s.h2}>การเริ่มงาน</Text>
        <Text>{b.terms.startCondition}</Text>
        <Text style={s.h2}>การชำระเงิน</Text>
        {b.payments.map((p, i) => (
          <View key={i} style={[s.row, { marginBottom: 2 }]} wrap={false}>
            <Text style={{ flex: 1 }}>{p.text} — {p.pct}%</Text><Text style={{ width: 90, textAlign: "right", fontWeight: 600 }}>{thb(p.amount)} บาท</Text>
          </View>
        ))}
        <Text style={s.h2}>ระยะเวลาดำเนินการ</Text>
        <Text>ระยะเวลาติดตั้งทั้งหมด {b.terms.buildDays} วัน {b.terms.buildNote}</Text>
      </Page>

      {/* ===== 4) ขอบเขตและสเปค ===== */}
      <Page size="A4" style={s.page}>
        <Header co={co} logo={logo} />
        <Footer no={no} />
        <Text style={s.h1}>ขอบเขตงานและข้อกำหนดอุปกรณ์</Text>
        <Text style={{ marginBottom: 6 }}>ระบบ {thb(pr.spec.dcKwp, 2)} kWp (DC) · {thb(pr.spec.acKw, 2)} kWac · {pr.spec.phase} เฟส · {inp.doc.installType}</Text>
        {b.spec.map((sec, i) => (
          <View key={i} wrap={false} style={{ marginBottom: 6 }}>
            <Text style={{ fontWeight: 700, color: C.navy }}>{sec.title}</Text>
            {sec.rows.map((r, j) => (<Text key={j} style={{ marginLeft: 10, fontSize: 9 }}>– {r}</Text>))}
          </View>
        ))}
        <Text style={s.h2}>งานด้านวิศวกรรม</Text>
        <Text style={{ fontSize: 9 }}>– สำรวจและออกแบบระบบใหม่ทุกครั้งให้ตรงกับความต้องการมากที่สุด ไม่มีค่าใช้จ่าย</Text>
        <Text style={{ fontSize: 9 }}>– ติดตั้งโดยทีมช่างผู้ชำนาญการ และตรวจสอบระบบ 1 ครั้งต่อปีตลอดระยะเวลารับประกันงานติดตั้ง</Text>
      </Page>

      {/* ===== 5) ROI ===== */}
      <Page size="A4" style={s.page}>
        <Header co={co} logo={logo} />
        <Footer no={no} />
        <Text style={s.h1}>ผลตอบแทนการลงทุน (ROI)</Text>
        <View style={[s.row, { marginBottom: 8 }]}>
          <Kpi label="ประหยัดปีแรก" value={thb(sv.year1.saving)} unit="บาท/ปี" />
          <Kpi label="ค่าไฟที่เหลือจ่าย" value={thb(sv.year1.billAfter)} unit="บาท/ปี (รวมค่าบริการ)" />
          <Kpi label="ประหยัดเฉลี่ย" value={`${(sv.year1.pctSaved * 100).toFixed(0)}%`} unit="ของค่าไฟเดิม" />
          <View style={{ flex: 1, backgroundColor: C.navy, padding: 9 }}>
            <Text style={{ color: "#c9d3de", fontSize: 8 }}>กำไรสุทธิ 25 ปี</Text>
            <Text style={{ color: C.lime, fontSize: 16, fontWeight: 700 }}>{thb(sm.net25)}</Text>
            <Text style={{ color: "#c9d3de", fontSize: 8 }}>บาท (หักเงินลงทุนแล้ว)</Text>
          </View>
        </View>
        <Text style={s.h2}>ผลผลิตและประหยัดรายเดือน (ปีที่ 1)</Text>
        <View style={s.row}>
          {["เดือน", "ผลิตได้ (kWh)", "ประหยัด (บาท)"].map((h, i) => (<Text key={i} style={[s.th, { flex: 1, textAlign: i ? "right" : "left" }]}>{h}</Text>))}
        </View>
        {sv.months.map((m, i) => (
          <View key={i} style={s.row} wrap={false}>
            <Text style={[s.td, { flex: 1 }]}>{MONTHS_TH[i]}</Text>
            <Text style={[s.td, { flex: 1, textAlign: "right" }]}>{thb(m.prodKwh)}</Text>
            <Text style={[s.td, { flex: 1, textAlign: "right" }]}>{thb(m.saving)}</Text>
          </View>
        ))}
        <View style={s.row}>
          <Text style={[s.td, { flex: 1, fontWeight: 700 }]}>รวม</Text>
          <Text style={[s.td, { flex: 1, textAlign: "right", fontWeight: 700 }]}>{thb(sv.year1.annualProd)}</Text>
          <Text style={[s.td, { flex: 1, textAlign: "right", fontWeight: 700 }]}>{thb(sv.year1.saving)}</Text>
        </View>
        <Text style={s.h2}>กระแสเงินสดสะสมสุทธิ 25 ปี (หลังหักเงินลงทุน {thb(sm.total)} บาท)</Text>
        <CashflowChart flow={sv.flow} price={sm.total} />
        <View style={[s.row, { marginTop: 2 }]}>
          {[1, 5, 10, 15, 20, 25].map((n) => (
            <View key={n} style={{ flex: 1 }}><Text style={s.small}>ปีที่ {n}</Text><Text style={{ fontSize: 9, fontWeight: 600 }}>{thb(yr(n).net)}</Text></View>
          ))}
        </View>
        <Text style={[s.small, { marginTop: 8 }]}>
          สมมติฐาน: ค่าไฟขึ้น {sv.assumptions.escalationPct}%/ปี · แผงเสื่อมสภาพ {sv.assumptions.degradationPct}%/ปี · {sv.assumptions.mode === "TOU" ? `อัตรา TOU (On Peak ${sv.assumptions.onPeak} / Off Peak ${sv.assumptions.offPeak} บาท/kWh + Ft ${sv.assumptions.ft}) คิดตามช่วงเวลาจริง จันทร์-ศุกร์ 09:00-22:00` : `อัตราเหมาจ่าย ${sv.assumptions.flatRate} บาท/kWh`} · ไม่คิดรายได้จากการขายไฟคืน · ไม่รวมค่าเปลี่ยนอุปกรณ์หลังหมดประกัน ตัวเลขทั้งหมดเป็นค่าคาดการณ์ ไม่ใช่ผลรับประกัน
        </Text>
      </Page>
    </Document>
  );
}
