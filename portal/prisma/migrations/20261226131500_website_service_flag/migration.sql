-- Add separated feature toggle for Pembuatan Website catalog/showcase
ALTER TABLE "SiteSetting"
ADD COLUMN IF NOT EXISTS "enableWebsiteService" BOOLEAN NOT NULL DEFAULT false;
