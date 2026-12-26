import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { codeInput } from "@sanity/code-input";
import { media } from "sanity-plugin-media";
import { assist } from "@sanity/assist";
import { schema } from "./sanity/schemaTypes";
import { projectId, dataset } from "./sanity/env";
import { structure } from "./sanity/structure";

export default defineConfig({
  basePath: "/content",
  name: "soundgoose-studio",
  title: "Sound Goose Studio",
  projectId,
  dataset,
  plugins: [
    structureTool({ structure }),
    media(),
    assist(),
    codeInput(),
    visionTool(),
  ],
  schema,
  scheduledDrafts: {
    enabled: true,
  },
  releases: {
    enabled: true,
  },
  advancedVersionControl: {
    enabled: true,
  },
  form: {
    components: {
      portableText: {
        plugins: (props) =>
          props.renderDefault({
            ...props,
            plugins: {
              ...props.plugins,
              markdown: { enabled: true },
              pasteLink: { enabled: true },
              typography: { enabled: true },
              table: { enabled: true },
            },
          }),
      },
    },
  },
});
