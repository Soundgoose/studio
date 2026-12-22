import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: "qcz8ykkg",
    dataset: "production",
  },
  deployment: {
    appId: "soundgoose-studio",
  },
  typegen: {
    enabled: true,
    path: "./app/**/*.{ts,tsx,js,jsx}",
    schema: "schema.json",
    generates: "./sanity.types.ts",
    overloadClientMethods: true,
  },
});
