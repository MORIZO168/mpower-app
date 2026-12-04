-- ============================================================
-- M Power — schema v3: ผลสำรวจหน้างาน เก็บใน jobs (ผูก A-Card)
-- วิธีใช้: Supabase > SQL Editor > วางทั้งไฟล์ > Run (รันซ้ำได้ ไม่ลบข้อมูล)
-- ============================================================
alter table jobs add column if not exists survey_date      date;
alter table jobs add column if not exists survey_by        text;
alter table jobs add column if not exists phone_line       text;
alter table jobs add column if not exists gps              text;
alter table jobs add column if not exists address          text;
alter table jobs add column if not exists building_type    text;
alter table jobs add column if not exists utility          text;     -- PEA / MEA
alter table jobs add column if not exists meter_size       text;
alter table jobs add column if not exists roof_type        text;
alter table jobs add column if not exists roof_direction   text;
alter table jobs add column if not exists roof_tilt        text;
alter table jobs add column if not exists bill_monthly_thb numeric;
alter table jobs add column if not exists units_monthly_kwh numeric;
alter table jobs add column if not exists dc_cable_m       numeric;
alter table jobs add column if not exists ac_cable_m       numeric;
alter table jobs add column if not exists mdb_to_meter_m   numeric;
alter table jobs add column if not exists inverter_spot    text;
alter table jobs add column if not exists battery_spot     text;
alter table jobs add column if not exists grounding        text;
alter table jobs add column if not exists ground_note      text;
alter table jobs add column if not exists mdb_free_slots   numeric;
alter table jobs add column if not exists floors           text;
alter table jobs add column if not exists site_access      text;
alter table jobs add column if not exists shading          text;
alter table jobs add column if not exists wifi             text;
alter table jobs add column if not exists site_contact     text;
alter table jobs add column if not exists survey_note      text;
-- ฟิลด์ที่พอร์ทัลช่างใช้อยู่แล้ว (ถ้ายังไม่มี)
alter table jobs add column if not exists sellback_mode    text;
alter table jobs add column if not exists main_breaker_a   numeric;
alter table jobs add column if not exists combiner_breaker_a numeric;
alter table jobs add column if not exists battery_kwh      numeric;
