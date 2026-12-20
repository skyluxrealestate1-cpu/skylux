CREATE TABLE IF NOT EXISTS "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"issuer" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);


CREATE TABLE IF NOT EXISTS "activity_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"admin_id" text,
	"lead_id" integer,
	"action" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);


CREATE TABLE IF NOT EXISTS "business_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"secondary_phone" text,
	"email" text,
	"whatsapp" text,
	"company_name" text NOT NULL,
	"industry" text NOT NULL,
	"business_type" text NOT NULL,
	"is_established" text,
	"services" jsonb,
	"space_requirement" text,
	"workspace_description" text,
	"brand_styles" jsonb,
	"brand_vision" text,
	"brand_requirements" jsonb,
	"additional_notes" text,
	"preferred_contact" text,
	"language" text DEFAULT 'en',
	"quiz_recommendations" jsonb,
	"referrer" text,
	"source" text DEFAULT '6_STEP_FORM' NOT NULL,
	"status" text DEFAULT 'NEW' NOT NULL,
	"priority" text DEFAULT 'NORMAL' NOT NULL,
	"assigned_to" text,
	"assigned_at" timestamp,
	"allow_previous_progress" boolean DEFAULT true NOT NULL,
	"email_sent" boolean DEFAULT false NOT NULL,
	"follow_up_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "business_requests_request_id_unique" UNIQUE("request_id")
);


CREATE TABLE IF NOT EXISTS "contact_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"secondary_phone" text,
	"email" text,
	"message" text NOT NULL,
	"language" text DEFAULT 'en',
	"created_at" timestamp DEFAULT now() NOT NULL
);


CREATE TABLE IF NOT EXISTS "database_backups" (
	"id" serial PRIMARY KEY NOT NULL,
	"filename" text NOT NULL,
	"storage_path" text NOT NULL,
	"file_size_bytes" integer NOT NULL,
	"backup_type" text NOT NULL,
	"status" text DEFAULT 'COMPLETED' NOT NULL,
	"tables_included" jsonb NOT NULL,
	"record_counts" jsonb NOT NULL,
	"checksum" text NOT NULL,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"restored_at" timestamp,
	"restored_by" text
);


CREATE TABLE IF NOT EXISTS "lead_notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"lead_id" integer NOT NULL,
	"admin_id" text NOT NULL,
	"section" text,
	"content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);


CREATE TABLE IF NOT EXISTS "meta_chat_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"channel" text DEFAULT 'WHATSAPP' NOT NULL,
	"external_user_id" text NOT NULL,
	"lead_id" integer,
	"current_step" text DEFAULT 'NAME' NOT NULL,
	"collected_data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"last_interaction" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "meta_chat_sessions_external_user_id_unique" UNIQUE("external_user_id")
);


CREATE TABLE IF NOT EXISTS "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"actor_id" text,
	"lead_id" integer,
	"type" text NOT NULL,
	"title_en" text NOT NULL,
	"title_ar" text NOT NULL,
	"message_en" text NOT NULL,
	"message_ar" text NOT NULL,
	"link" text NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"read_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);


CREATE TABLE IF NOT EXISTS "offices" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title_en" text NOT NULL,
	"title_ar" text NOT NULL,
	"description_en" text NOT NULL,
	"description_ar" text NOT NULL,
	"tagline_en" text,
	"tagline_ar" text,
	"cover_image" text NOT NULL,
	"icon" text DEFAULT 'Building',
	"gallery_images" jsonb DEFAULT '[]'::jsonb,
	"features_en" jsonb DEFAULT '[]'::jsonb,
	"features_ar" jsonb DEFAULT '[]'::jsonb,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "offices_slug_unique" UNIQUE("slug")
);


CREATE TABLE IF NOT EXISTS "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);


CREATE TABLE IF NOT EXISTS "site_settings" (
	"id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
	"phone1" text DEFAULT '01006260225',
	"phone2" text DEFAULT '01002105551',
	"whatsapp1" text DEFAULT '+201006260225',
	"whatsapp2" text DEFAULT '+201002105551',
	"floating_whatsapp" text DEFAULT '+201006260225',
	"email" text DEFAULT 'contact@enterprise-crm.com',
	"address_en" text DEFAULT '22 El Tayaran Street, Nasr City, Cairo, Egypt',
	"address_ar" text DEFAULT '٢٢ شارع الطيران، مدينة نصر، القاهرة، مصر',
	"map_embed_url" text DEFAULT 'https://maps.google.com/maps?q=22+El-Tayaran+St,+Nasr+City,+Cairo&t=&z=16&ie=UTF8&iwloc=&output=embed',
	"map_direct_url" text DEFAULT 'https://maps.app.goo.gl/94pgs6iY1yvMEbwm7',
	"tiktok_url" text,
	"instagram_url" text DEFAULT 'https://www.instagram.com/enterprise.workspace?igsi=MXJ1YnljY3poOTQ0cw==',
	"facebook_url" text,
	"twitter_url" text,
	"linkedin_url" text,
	"youtube_url" text,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by" text
);


CREATE TABLE IF NOT EXISTS "system_subscription" (
	"id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
	"is_locked" boolean DEFAULT false NOT NULL,
	"lock_at" timestamp,
	"grace_period_hours" integer DEFAULT 24 NOT NULL,
	"amount" numeric(12, 2) DEFAULT '15000.00' NOT NULL,
	"currency" text DEFAULT 'EGP' NOT NULL,
	"billing_period" text DEFAULT 'Annual Renewal' NOT NULL,
	"reason_points" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"title_en" text DEFAULT 'Platform License Renewal Required' NOT NULL,
	"title_ar" text DEFAULT 'تجديد ترخيص النظام مطلوب للاستمرار' NOT NULL,
	"message_en" text DEFAULT 'Your enterprise platform maintenance and infrastructure subscription is due. Please settle the pending invoice to resume operations.' NOT NULL,
	"message_ar" text DEFAULT 'انتهت فترة اشتراك البنية التحتية والصيانة للمنصة. يرجى سداد مستحقات التجديد لاستئناف العمل.' NOT NULL,
	"payment_method_en" text DEFAULT 'Instapay / Bank Wire / Cashier' NOT NULL,
	"payment_method_ar" text DEFAULT 'انستاباي / تحويل بنكي / استلام نقدي' NOT NULL,
	"payment_details_en" text DEFAULT 'Instapay: dev-team@instapay | IBAN: EG00000000000000000000' NOT NULL,
	"payment_details_ar" text DEFAULT 'انستاباي: dev-team@instapay | الآيبان: EG00000000000000000000' NOT NULL,
	"contact_whatsapp" text DEFAULT '+201006260225' NOT NULL,
	"last_modified_by" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);


CREATE TABLE IF NOT EXISTS "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"role" text DEFAULT 'ADMIN' NOT NULL,
	"permissions" jsonb DEFAULT '[]'::jsonb,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);


CREATE TABLE IF NOT EXISTS "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);


ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;

ALTER TABLE "database_backups" ADD CONSTRAINT "database_backups_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;

ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;

-- ============================================================
-- 1. SEED DEFAULT ADMINS (Roles & Permissions)
-- ============================================================
INSERT INTO "user" (id, name, email, email_verified, role, permissions, is_active)
VALUES
  ('usr-dev-admin-001', 'System Developer', 'dev@enterprise-demo.com', true, 'DEV_ADMIN', '["leads.view","leads.update","leads.delete","leads.assign","leads.change_status","leads.change_priority","leads.add_notes","contacts.view","admins.view","admins.create","admins.update","admins.disable","admins.delete","admins.manage_permissions","activity_logs.view","settings.view","settings.update"]'::jsonb, true),
  ('usr-super-admin-002', 'Alex Vance (Super Admin)', 'admin@enterprise-demo.com', true, 'SUPER_ADMIN', '["leads.view","leads.update","leads.delete","leads.assign","leads.change_status","leads.change_priority","leads.add_notes","contacts.view","admins.view","admins.create","admins.update","admins.disable","admins.delete","admins.manage_permissions","activity_logs.view","settings.view","settings.update"]'::jsonb, true),
  ('usr-sales-lead-003', 'Tarek Fayed (Senior Sales Specialist)', 'sales@enterprise-demo.com', true, 'ADMIN', '["leads.view","leads.update","leads.change_status","leads.change_priority","leads.add_notes","contacts.view"]'::jsonb, true),
  ('usr-ops-lead-004', 'Laila Hassan (Operations & Client Success)', 'operations@enterprise-demo.com', true, 'ADMIN', '["leads.view","leads.update","leads.change_status","leads.add_notes","settings.view"]'::jsonb, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  role = EXCLUDED.role,
  permissions = EXCLUDED.permissions,
  is_active = EXCLUDED.is_active;

-- ============================================================
-- 2. SEED SITE SETTINGS
-- ============================================================
INSERT INTO "site_settings" (id, phone1, phone2, whatsapp1, whatsapp2, floating_whatsapp, email, address_en, address_ar, map_embed_url, map_direct_url)
VALUES (
  'default',
  '+20 100 626 0225',
  '+20 100 210 5551',
  '+201006260225',
  '+201002105551',
  '+201006260225',
  'contact@enterprise-crm.com',
  '22 El Tayaran Street, Nasr City, Cairo, Egypt',
  '٢٢ شارع الطيران، مدينة نصر، القاهرة، مصر',
  'https://maps.google.com/maps?q=22+El-Tayaran+St,+Nasr+City,+Cairo&t=&z=16&ie=UTF8&iwloc=&output=embed',
  'https://maps.app.goo.gl/94pgs6iY1yvMEbwm7'
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 3. SEED SYSTEM SUBSCRIPTION CONFIG
-- ============================================================
INSERT INTO "system_subscription" (id, is_locked, lock_at, grace_period_hours, amount, currency, billing_period, title_en, title_ar, message_en, message_ar, payment_method_en, payment_method_ar, payment_details_en, payment_details_ar, contact_whatsapp, reason_points)
VALUES (
  'default',
  false,
  null,
  48,
  25000.00,
  'EGP',
  'Annual Maintenance & Cloud Hosting',
  'Enterprise CRM License Active',
  'ترخيص نظام إدارة علاقات العملاء سارٍ',
  'Your enterprise CRM license is active and running in high-availability mode.',
  'ترخيص نظام إدارة علاقات العملاء سارٍ ويعمل بنمط التوافرية العالية.',
  'Instapay / Commercial Bank of Egypt (CIB)',
  'انستاباي / البنك التجاري الدولي (CIB)',
  'Instapay: enterprise-billing@instapay | IBAN: EG3800100000000000123456789',
  'انستاباي: enterprise-billing@instapay | الآيبان: EG3800100000000000123456789',
  '+201006260225',
  '[{"id":"1","labelEn":"Enterprise PostgreSQL & High Availability Sync","labelAr":"مزامنة قاعدة بيانات إنتربرايز وتوافرية مدارة","active":true},{"id":"2","labelEn":"Real-time Omnichannel Lead Intake Engine","labelAr":"محرك استقبال العملاء اللحظي عبر واتساب ومسنجر","active":true},{"id":"3","labelEn":"Cryptographic Daily Disaster Recovery Backups","labelAr":"نسخ احتياطي مشفر يومي ضد الكوارث والأعطال","active":true}]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 4. SEED OFFICES CATALOG
-- ============================================================
INSERT INTO "offices" (slug, title_en, title_ar, description_en, description_ar, tagline_en, tagline_ar, cover_image, gallery_images, features_en, features_ar, sort_order, is_published)
VALUES
  ('executive-suite-nasr-city', 'Executive Presidential Suite', 'الجناح التنفيذي للشركات', 'Furnished private glass-partitioned office for 4-6 executives with soundproofing and ergonomic seating.', 'مكتب تنفيذي مؤثث بالكامل يتسع لـ 4 إلى 6 أفراد مع عوازل صوتية وإطلالة مميزة على شارع الطيران.', 'Nasr City Prime Location', 'موقع استراتيجي بمدينة نصر', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', '["https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80","https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80"]'::jsonb, '["High-speed 500Mbps Fiber WiFi","Private AC Control","Free 15h Monthly Boardroom Access","Official Commercial Address"]'::jsonb, '["إنترنت ألياف ضوئية فائق السرعة","تكييف مستقل","15 ساعة شهرياً لقاعات الاجتماعات","عنوان قانوني للسجل التجاري والضرائب"]'::jsonb, 1, true),
  ('boardroom-smart-tayaran', 'Smart High-Tech Boardroom', 'قاعة اجتماعات ذكية متطورة', 'Equipped with 4K interactive display, Cisco conference mic array, and ultra-high-speed fiber connection.', 'مجهزة بشاشات تفاعلية 4K، أنظمة صوتيات احترافية، وشبكة مؤتمرات مرئية فائقة السرعة.', 'Capacity up to 14 People', 'تتسع حتى 14 شخصاً', 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80', '["https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80"]'::jsonb, '["4K 75-inch Presentation Display","Multi-Directional Microphone","Catering & Coffee Station Included"]'::jsonb, '["شاشة عرض 75 بوصة 4K","ميكروفونات محيطية ذكية","خدمة ضيافة ومشروبات متكاملة"]'::jsonb, 2, true),
  ('dedicated-coworking-desk', 'Dedicated Coworking Desk', 'مكتب عمل مخصص دائم', 'Reserved 24/7 dedicated desk with lockable storage drawer, premium mesh chair, and community benefits.', 'مكتب عمل خاص بك متاح 24/7 مع وحدة تخزين بقفل ومقعد مريح وشبكة علاقات عمل واسعة.', 'Freelancers & Tech Startups', 'لرواد الأعمال والمهنيين المستقلين', 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80', '[]'::jsonb, '["24/7 Access","Lockable Pedestal","Free Coffee & Tea","Printing & Scanning Quota"]'::jsonb, '["دخول على مدار الساعة","درج تخزين مقفل","مشروبات ساخنة غير محدودة","رصيد طباعة وتصوير شهري"]'::jsonb, 3, true)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 5. SEED SAMPLE BUSINESS LEADS
-- ============================================================
INSERT INTO "business_requests" (request_id, name, phone, secondary_phone, email, whatsapp, company_name, industry, business_type, is_established, services, space_requirement, workspace_description, brand_styles, brand_vision, brand_requirements, additional_notes, preferred_contact, language, source, status, priority, assigned_to, assigned_at, allow_previous_progress, email_sent, follow_up_at, created_at)
VALUES
  ('REQ-2026-9041', 'Tamer El-Kady', '+201012345678', '+201288889999', 'tamer@apexfintech.eg', '+201012345678', 'Apex FinTech Solutions', 'Financial Technology', 'LLC (شركة ذات مسؤولية محدودة)', 'NO', '["Company Formation", "Tax Registration", "Virtual Office Address"]'::jsonb, 'Private Office (4-6 desks)', 'Requires quiet room with dedicated fiber connection for secure payment processing development.', '["Modern Minimalist", "Corporate Navy"]'::jsonb, 'Become the leading micro-lending API provider in North Africa.', '["Logo Suite", "Brand Guidelines"]'::jsonb, 'Wants to complete registration before end of month to close seed funding round.', 'WhatsApp', 'en', '6_STEP_FORM', 'IN_PROGRESS', 'URGENT', 'usr-sales-lead-003', NOW() - INTERVAL '3 days', true, true, NOW() + INTERVAL '1 day', NOW() - INTERVAL '5 days'),
  ('REQ-2026-9042', 'Dr. Laila Mansour', '+201145678901', null, 'laila.mansour@curelink.health', '+201145678901', 'CureLink Telehealth Egypt', 'Healthcare & MedTech', 'Joint Stock Company (شركة مساهمة)', 'NO', '["Corporate Governance", "Boardroom Access", "Accounting Audit"]'::jsonb, 'Smart Boardroom 20h/mo', 'Doctor board meetings & investor pitch sessions.', '["Clean Clinical", "Warm Teal"]'::jsonb, 'Tele-consultation portal connecting regional specialists.', '["Digital Letterhead", "Investor Pitch Deck"]'::jsonb, 'Requires official commercial address in Nasr City for Ministry of Health digital license.', 'Phone', 'en', 'WHATSAPP', 'NEW', 'HIGH', 'usr-ops-lead-004', NOW() - INTERVAL '1 day', true, false, NOW() + INTERVAL '2 days', NOW() - INTERVAL '1 day'),
  ('REQ-2026-9043', 'Karim Abdel-Aziz', '+201099887766', null, 'karim@solarcraft-eg.com', '+201099887766', 'SolarCraft Energy Systems', 'Renewable Energy & Engineering', 'Sole Proprietorship (منشأة فردية)', 'YES', '["Tax Card Exemption", "Accounting & Bookkeeping"]'::jsonb, 'Dedicated Coworking Desk', 'Needs permanent desk in Nasr City for field engineers rotation.', '[]'::jsonb, 'Solar energy provider for commercial farms in Upper Egypt.', '[]'::jsonb, 'Needs accounting audit for previous fiscal year under Egyptian Tax Authority.', 'WhatsApp', 'ar', 'FACEBOOK', 'CONTACTED', 'NORMAL', 'usr-sales-lead-003', NOW() - INTERVAL '4 days', true, true, NOW() - INTERVAL '1 day', NOW() - INTERVAL '8 days'),
  ('REQ-2026-9044', 'Eng. Sherif El-Gazzar', '+201200112233', null, 'sherif@gazzardesign.studio', '+201200112233', 'Gazzar Architecture Studio', 'Architecture & Interior Design', 'LLC (شركة ذات مسؤولية محدودة)', 'YES', '["Virtual Office Address", "Meeting Room Access"]'::jsonb, 'Virtual Office + Boardroom 10h/mo', 'Requires prime business address for client contracts and portfolio meetings.', '[]'::jsonb, 'Boutique architectural practice specializing in luxury residential developments.', '[]'::jsonb, 'Contract signed, awaiting initial deposit receipt.', 'Email', 'en', 'CONTACT_FORM', 'COMPLETED', 'NORMAL', 'usr-ops-lead-004', NOW() - INTERVAL '12 days', true, true, null, NOW() - INTERVAL '15 days'),
  ('REQ-2026-9045', 'Nabil Farag', '+201012345678', null, 'nabil.farag@transmed-logistics.com', '+201012345678', 'TransMed Cold Chain Logistics', 'Supply Chain & Cold Storage', 'LLC (شركة ذات مسؤولية محدودة)', 'NO', '["Customs Clearance Licensing", "Corporate Formation"]'::jsonb, 'Private Suite 6 Desks', 'Office space needed near Cairo Airport transit route.', '[]'::jsonb, 'Pharmaceutical cold chain logistics distribution across MENA.', '[]'::jsonb, 'Duplicate test: phone matches Apex FinTech Solutions to verify duplicate badge.', 'WhatsApp', 'ar', '6_STEP_FORM', 'NEW', 'URGENT', 'usr-sales-lead-003', NOW() - INTERVAL '2 hours', true, false, NOW() + INTERVAL '4 hours', NOW() - INTERVAL '2 hours')
ON CONFLICT (request_id) DO NOTHING;

-- ============================================================
-- 6. SEED LEAD NOTES
-- ============================================================
INSERT INTO "lead_notes" (lead_id, admin_id, section, content, created_at)
SELECT id, 'usr-sales-lead-003', 'CUSTOMER_PROFILE', 'Verified founder identity and commercial credentials. Seed round is backed by 500 Global.', NOW() - INTERVAL '2 days'
FROM "business_requests" WHERE request_id = 'REQ-2026-9041';

INSERT INTO "lead_notes" (lead_id, admin_id, section, content, created_at)
SELECT id, 'usr-ops-lead-004', 'LEGAL_ENTITY', 'Articles of Association drafted under Law 159. Ready for notary authentication.', NOW() - INTERVAL '1 day'
FROM "business_requests" WHERE request_id = 'REQ-2026-9041';

-- ============================================================
-- 7. SEED NOTIFICATIONS
-- ============================================================
INSERT INTO "notifications" (user_id, actor_id, lead_id, type, title_en, title_ar, message_en, message_ar, link, is_read)
SELECT 'usr-sales-lead-003', 'usr-super-admin-002', id, 'LEAD_ASSIGNED', 'Lead Assigned: Apex FinTech Solutions', 'تم إسناد طلب: Apex FinTech Solutions', 'You were assigned lead Apex FinTech Solutions. Priority: URGENT.', 'تم إسناد العميل Apex FinTech Solutions إلى حسابك. الأولوية: عاجل.', '/admin/leads/' || id, false
FROM "business_requests" WHERE request_id = 'REQ-2026-9041'
LIMIT 1;

-- ============================================================
-- 8. SEED CONTACT MESSAGES
-- ============================================================
INSERT INTO "contact_messages" (name, phone, email, message, language)
VALUES
  ('Bassem Youssef', '+201011223344', 'bassem@techstar.io', 'Hello, what are your monthly rates for a dedicated desk for 3 developers?', 'en'),
  ('سارة النجار', '+201277665544', 'sara@al-najjar-law.com', 'أرغب في الاستفسار عن استخراج السجل التجاري والبطاقة الضريبية لشركة استشارات هندسية.', 'ar');

-- ============================================================
-- 9. SEED DISASTER RECOVERY BACKUP SNAPSHOTS
-- ============================================================
INSERT INTO "database_backups" (filename, storage_path, file_size_bytes, backup_type, status, tables_included, record_counts, checksum, created_by, created_at)
VALUES
  ('backup_prod_20261112_030000.json.gz', 'backups/automated/backup_prod_20261112_030000.json.gz', 245890, 'AUTOMATED_DAILY', 'COMPLETED', '["business_requests","lead_notes","activity_logs","user","site_settings","offices","notifications"]'::jsonb, '{"business_requests":64,"lead_notes":142,"activity_logs":380,"notifications":95}'::jsonb, 'sha256-e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'usr-dev-admin-001', NOW() - INTERVAL '1 day'),
  ('backup_manual_client_demo.json.gz', 'backups/manual/backup_manual_client_demo.json.gz', 261400, 'MANUAL_SUPERADMIN', 'COMPLETED', '["business_requests","lead_notes","activity_logs","user","site_settings","offices","notifications","system_subscription"]'::jsonb, '{"business_requests":68,"lead_notes":154,"activity_logs":410,"notifications":104}'::jsonb, 'sha256-a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0', 'usr-super-admin-002', NOW());
