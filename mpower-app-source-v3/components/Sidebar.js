"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

// เมนูจัดตาม 6 เสาธุรกิจ: ภาพรวม / ขาย / CRM&ตลาด / หน้างาน&ติดตั้ง / หลังการขาย / สต๊อก&จัดซื้อ / บัญชี
const NAV = [
  { group: "ภาพรวม", items: [
    { href: "/", label: "แดชบอร์ด", icon: "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10" },
    { href: "/pipeline", label: "Pipeline งาน", icon: "M4 6h16M4 12h10M4 18h6" },
    { href: "/forecast", label: "Forecast", icon: "M4 19l5-5 4 4 7-8M14 6h4v4" },
  ]},
  { group: "งานขาย & เสนอราคา", items: [
    { href: "/leads", label: "ลูกค้า / A-Card", icon: "M3 5h18M3 12h18M3 19h12" },
    { href: "/booth", label: "บูธ / งานอีเวนต์", icon: "M4 7h16v13H4zM4 7l2-4h12l2 4M9 12h6" },
    { href: "/prequalify", label: "Load Profile", icon: "M3 3v18h18M7 15l3-4 3 3 4-6" },
    { href: "/roi", label: "ROI / ประหยัดค่าไฟ", icon: "M3 3v18h18M18 9l-5 5-3-3-4 4" },
    { href: "/design", label: "ออกแบบหลังคา", icon: "M4 20V6l8-3 8 3v14M4 20h16M9 20v-6h6v6" },
    { href: "/proposal/new", label: "ใบเสนอราคา + Proposal (ใหม่)", icon: "M7 3h7l5 5v13H7zM14 3v5h5M9 13h6M9 17h6" },
    { href: "/quote", label: "ใบเสนอ / BOQ (เดิม)", icon: "M7 3h7l5 5v13H7zM14 3v5h5M9 13h6M9 17h6" },
    { href: "/proposal", label: "ชุดนำเสนอ Load Profile (เดิม)", icon: "M4 4h16v12H4zM2 20h20M9 8l2 2 4-4" },
  ]},
  { group: "CRM & การตลาด", items: [
    { href: "/inbox", label: "อินบ็อกซ์รวม (แชท)", icon: "M4 4h16v12H5.2L4 17.5zM8 9h8M8 12h5" },
    { href: "/assistant", label: "ผู้ช่วย AI", icon: "M12 2a5 5 0 015 5v1a5 5 0 01-10 0V7a5 5 0 015-5zM4 21c0-4 4-6 8-6s8 2 8 6" },
  ]},
  { group: "หน้างาน & ติดตั้ง", items: [
    { href: "/survey", label: "สำรวจหน้างาน", icon: "M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7zM12 11a2 2 0 100-4 2 2 0 000 4z" },
    { href: "/workorder", label: "ใบสั่งงาน + นัดติดตั้ง", icon: "M9 11l3 3 8-8M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9" },
    { href: "/pea", label: "ขอขนานไฟ (PEA)", icon: "M13 2L3 14h7l-1 8 10-12h-7z" },
    { href: "/handover", label: "ส่งมอบงาน", icon: "M9 12l2 2 4-4M7 3h10l4 4v14H3V7z" },
    { href: "/record", label: "บันทึกงานติดตั้ง", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" },
  ]},
  { group: "บริการหลังการขาย", items: [
    { href: "/service", label: "ดูแลหลังติดตั้ง (O&M)", icon: "M12 8v4l3 2M12 3a9 9 0 100 18 9 9 0 000-18" },
    { href: "/fleet", label: "ระบบที่ติดตั้ง (Fleet)", icon: "M12 3a9 9 0 100 18 9 9 0 000-18M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18" },
    { href: "/impact", label: "ผลกระทบ / โชว์ลูกค้า", icon: "M12 3v18M5 21c0-6 3-9 7-9M19 21c0-4-2-6-5-6M12 3c2 2 3 4 3 6" },
  ]},
  { group: "สต๊อก & จัดซื้อ", items: [
    { href: "/supply", label: "Supply / สต็อก", icon: "M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" },
    { href: "/intake", label: "รับของเข้าสต็อก (สแกน)", icon: "M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" },
    { href: "/subs", label: "ซับคอนแทรค", icon: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" },
    { href: "/disburse", label: "อนุมัติเบิก (ช่าง)", icon: "M9 12l2 2 4-4M12 3a9 9 0 100 18 9 9 0 000-18" },
  ]},
  { group: "บัญชี & การเงิน", items: [
    { href: "/finance", label: "การเงิน (P&L)", icon: "M3 6h18v12H3zM3 10h18M7 15h4" },
    { href: "/rates", label: "ตั้งค่าราคา", icon: "M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" },
    { href: "/packages", label: "แพคเกจการขาย", icon: "M20 7l-8-4-8 4 8 4 8-4zM4 7v10l8 4 8-4V7M12 11v10" },
  ]},
];

function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 48 48" aria-hidden="true">
      <g fill="#B9ED3D">
        <path d="M11 8 h13 l-4 12 h-13 z" /><path d="M27 8 h13 l-4 12 h-13 z" />
        <path d="M8 24 h13 l-4 12 h-13 z" /><path d="M24 24 h13 l-4 12 h-13 z" />
      </g>
    </svg>
  );
}

function NavItems({ path, onNav }) {
  return NAV.map((sec) => (
    <div key={sec.group} className="mb-3">
      <div className="px-5 pt-1 pb-1 font-brand text-[10px] font-semibold text-[#6F93B5]">{sec.group}</div>
      {sec.items.map((n) => {
        const active = n.href === "/" ? path === "/" : n.href === "/proposal" ? path === "/proposal" : path === n.href || path.startsWith(n.href + "/");
        const cls = "flex items-center gap-3 px-5 py-2 text-[13px] transition-colors border-l-2 " +
          (active ? "bg-[#16304a] text-white font-semibold border-[#B9ED3D]" : "text-[#c9d3de] hover:text-white hover:bg-[#13283d] border-transparent");
        return (
          <Link key={n.href} href={n.href} onClick={onNav} className={cls}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={active ? "#B9ED3D" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={n.icon} /></svg>
            {n.label}
          </Link>
        );
      })}
    </div>
  ));
}

function Brand() {
  return (
    <>
      <Mark />
      <div>
        <div className="font-brand font-bold leading-none text-white text-[15px]">MPower Solar</div>
        <div className="font-brand text-[9px] text-[#B9ED3D] mt-1.5" style={{ letterSpacing: "0.28em" }}>Own your energy.</div>
      </div>
    </>
  );
}

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-60 flex-col bg-[#0E1F31] text-white">
        <div className="px-5 py-5 flex items-center gap-2.5 border-b border-[#1c3550]"><Brand /></div>
        <nav className="flex-1 py-3 overflow-y-auto"><NavItems path={path} /></nav>
        <div className="px-5 py-3 border-t border-[#1c3550] text-[11px] text-[#6F93B5]">MPower Solar · ต่อ Supabase</div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 h-14 z-40 bg-[#0E1F31] border-b border-[#1c3550] flex items-center gap-3 px-4">
        <button onClick={() => setOpen(true)} aria-label="เปิดเมนู" className="p-1 -ml-1 text-white">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        {path !== "/" && (
          <button onClick={() => router.back()} aria-label="ย้อนกลับ" className="p-1 text-[#c9d3de]">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
        )}
        <Mark />
        <span className="font-brand font-bold text-white text-[14px]">MPower Solar</span>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[78%] max-w-[300px] bg-[#0E1F31] text-white flex flex-col shadow-xl">
            <div className="px-5 py-4 flex items-center gap-2.5 border-b border-[#1c3550]">
              <Brand />
              <button onClick={() => setOpen(false)} aria-label="ปิดเมนู" className="ml-auto p-1 text-[#c9d3de]">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <nav className="flex-1 py-3 overflow-y-auto"><NavItems path={path} onNav={() => setOpen(false)} /></nav>
            <div className="px-5 py-3 border-t border-[#1c3550] text-[11px] text-[#6F93B5]">MPower Solar · ต่อ Supabase</div>
          </aside>
        </div>
      )}
    </>
  );
}
