import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" ADD COLUMN "featured" boolean DEFAULT false;
  ALTER TABLE "_posts_v" ADD COLUMN "version_featured" boolean DEFAULT false;
  ALTER TABLE "newsletters" DROP COLUMN "broadcast_sent_at";
  ALTER TABLE "newsletters" DROP COLUMN "broadcast_resend_id";
  ALTER TABLE "newsletters" DROP COLUMN "broadcast_status";
  ALTER TABLE "_newsletters_v" DROP COLUMN "version_broadcast_sent_at";
  ALTER TABLE "_newsletters_v" DROP COLUMN "version_broadcast_resend_id";
  ALTER TABLE "_newsletters_v" DROP COLUMN "version_broadcast_status";
  DROP TYPE "public"."enum_newsletters_broadcast_status";
  DROP TYPE "public"."enum__newsletters_v_version_broadcast_status";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_newsletters_broadcast_status" AS ENUM('draft', 'ready', 'sent');
  CREATE TYPE "public"."enum__newsletters_v_version_broadcast_status" AS ENUM('draft', 'ready', 'sent');
  ALTER TABLE "newsletters" ADD COLUMN "broadcast_sent_at" timestamp(3) with time zone;
  ALTER TABLE "newsletters" ADD COLUMN "broadcast_resend_id" varchar;
  ALTER TABLE "newsletters" ADD COLUMN "broadcast_status" "enum_newsletters_broadcast_status" DEFAULT 'draft';
  ALTER TABLE "_newsletters_v" ADD COLUMN "version_broadcast_sent_at" timestamp(3) with time zone;
  ALTER TABLE "_newsletters_v" ADD COLUMN "version_broadcast_resend_id" varchar;
  ALTER TABLE "_newsletters_v" ADD COLUMN "version_broadcast_status" "enum__newsletters_v_version_broadcast_status" DEFAULT 'draft';
  ALTER TABLE "posts" DROP COLUMN "featured";
  ALTER TABLE "_posts_v" DROP COLUMN "version_featured";`)
}
