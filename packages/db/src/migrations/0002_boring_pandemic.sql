CREATE TABLE "promo_banner" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"badge" text NOT NULL,
	"title" text NOT NULL,
	"subtitle" text NOT NULL,
	"cta_label" text NOT NULL,
	"cta_href" text NOT NULL,
	"image_url" text NOT NULL,
	"tone" text DEFAULT 'green' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "promo_banner_slug_unique" UNIQUE("slug")
);
