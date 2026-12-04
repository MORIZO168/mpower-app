// POST /api/survey/photo (multipart: jobId, key, file) — อัปรูปสำรวจเข้า bucket install-photos + บันทึก work_photos
// checklist_key = "sv_<หมวด>" แยกจากรูปติดตั้งของช่าง
import { isConfigured, adminClient } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "install-photos";

export async function POST(req) {
  if (!isConfigured()) return Response.json({ error: "ยังไม่ได้ตั้ง env ของ Supabase" }, { status: 400 });
  try {
    const fd = await req.formData();
    const jobId = String(fd.get("jobId") || "");
    const key = String(fd.get("key") || "").replace(/[^a-z0-9_]/gi, "");
    const file = fd.get("file");
    if (!jobId || !key || !file || typeof file === "string") return Response.json({ error: "ข้อมูลไม่ครบ" }, { status: 400 });
    if (!/^JOB-[0-9A-Za-z-]+$/.test(jobId)) return Response.json({ error: "เลขงานไม่ถูกต้อง" }, { status: 400 });
    if (file.size > 12 * 1024 * 1024) return Response.json({ error: "รูปใหญ่เกิน 12MB" }, { status: 413 });

    const ext = ((file.name || "x.jpg").split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${jobId}/sv_${key}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
    const sb = adminClient();
    const up = await sb.storage.from(BUCKET).upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type || "image/jpeg", upsert: false });
    if (up.error) throw up.error;
    const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(path);
    const ins = await sb.from("work_photos").insert({ job_id: jobId, checklist_key: `sv_${key}`, photo_url: pub.publicUrl, uploaded_by: "survey" });
    if (ins.error) throw ins.error;
    return Response.json({ ok: true, url: pub.publicUrl });
  } catch (e) {
    return Response.json({ error: String(e.message || e).slice(0, 300) }, { status: 502 });
  }
}
