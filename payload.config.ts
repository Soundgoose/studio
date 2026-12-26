import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Authors } from "./payload/collections/Authors";
import { Categories } from "./payload/collections/Categories";
import { Media } from "./payload/collections/Media";
import { Newsletters } from "./payload/collections/Newsletters";
import { Posts } from "./payload/collections/Posts";
import { Users } from "./payload/collections/Users";
import { blogEditor } from "./payload/editor";
import { migrations } from "./migrations";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const connectionString =
  process.env.DATABASE_URI ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  "";

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: "light",
    meta: {
      titleSuffix: " | Soundgoose",
      icons: [
        {
          rel: "icon",
          type: "image/svg+xml",
          url: "/brand/logomark-light.svg",
        },
      ],
    },
    components: {
      graphics: {
        Logo: "/payload/components/BrandLogo#BrandLogo",
        Icon: "/payload/components/BrandIcon#BrandIcon",
      },
      beforeDashboard: ["/payload/components/DashboardBanner#DashboardBanner"],
      afterNavLinks: ["/payload/components/AdminNavLinks#AdminNavLinks"],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Posts, Newsletters, Media, Authors, Categories, Users],
  editor: blogEditor,
  secret: process.env.PAYLOAD_SECRET || "dev-only-change-me-in-production",
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || undefined,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString,
      max: 5,
    },
    prodMigrations: migrations,
  }),
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  sharp,
});
