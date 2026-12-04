import fs from "fs";
import path from "path";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import ProposalDoc from "@/components/proposal/ProposalDoc";
import { buildProposal } from "@/lib/proposal/build";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST { input } → application/pdf — คำนวณใหม่ฝั่งเซิร์ฟเวอร์ทั้งหมด (ไม่เชื่อตัวเลขจาก client)
export async function POST(req) {
  try {
    const body = await req.json();
    const b = buildProposal(body.input || body);
    const logoPath = path.join(process.cwd(), "public", "brand", "logo-dark.png");
    const logo = fs.existsSync(logoPath) ? logoPath : null;
    const buf = await renderToBuffer(React.createElement(ProposalDoc, { b, logo }));
    const safe = (s) => String(s || "").replace(/[^\p{L}\p{N}._ -]/gu, "").trim().replace(/\s+/g, "_");
    const name = `Proposal_${safe(b.input.doc.quoteNo) || "draft"}_${safe(b.input.customer.name)}.pdf`;
    return new Response(buf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="proposal.pdf"; filename*=UTF-8''${encodeURIComponent(name)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return Response.json({ error: String(e && e.message ? e.message : e) }, { status: 400 });
  }
}
