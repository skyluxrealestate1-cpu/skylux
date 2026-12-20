CREATE TABLE "account" (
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
--> statement-breakpoint
CREATE TABLE "activity_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"admin_id" text,
	"lead_id" integer,
	"action" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "business_requests" (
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
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"secondary_phone" text,
	"email" text,
	"message" text NOT NULL,
	"language" text DEFAULT 'en',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "database_backups" (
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
--> statement-breakpoint
CREATE TABLE "lead_notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"lead_id" integer NOT NULL,
	"admin_id" text NOT NULL,
	"section" text,
	"content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meta_chat_sessions" (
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
--> statement-breakpoint
CREATE TABLE "notifications" (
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
--> statement-breakpoint
CREATE TABLE "offices" (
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
--> statement-breakpoint
CREATE TABLE "session" (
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
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
	"phone1" text DEFAULT '01006260225',
	"phone2" text DEFAULT '01002105551',
	"whatsapp1" text DEFAULT '+201006260225',
	"whatsapp2" text DEFAULT '+201002105551',
	"floating_whatsapp" text DEFAULT '+201006260225',
	"email" text DEFAULT 'hishamazab198191@gmail.com',
	"address_en" text DEFAULT '22 El Tayaran Street, Nasr City, Cairo, Egypt',
	"address_ar" text DEFAULT '٢٢ شارع الطيران، مدينة نصر، القاهرة، مصر',
	"map_embed_url" text DEFAULT 'https://maps.google.com/maps?q=22+El-Tayaran+St,+Nasr+City,+Cairo&t=&z=16&ie=UTF8&iwloc=&output=embed',
	"map_direct_url" text DEFAULT 'https://maps.app.goo.gl/94pgs6iY1yvMEbwm7',
	"tiktok_url" text,
	"instagram_url" text DEFAULT 'https://www.instagram.com/startup.coworking.space?igsi=MXJ1YnljY3poOTQ0cw==',
	"facebook_url" text,
	"twitter_url" text,
	"linkedin_url" text,
	"youtube_url" text,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by" text
);
--> statement-breakpoint
CREATE TABLE "system_subscription" (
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
--> statement-breakpoint
CREATE TABLE "user" (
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
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "database_backups" ADD CONSTRAINT "database_backups_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;