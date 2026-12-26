import {
  BlockquoteFeature,
  BlocksFeature,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  UploadFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";
import { CalloutBlock } from "./blocks/callout";
import { CodeBlock } from "./blocks/code";
import { EmbedBlock } from "./blocks/embed";

const OVERRIDDEN_KEYS = new Set([
  "heading",
  "blockquote",
  "horizontalRule",
  "upload",
]);

export const blogEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter(
      (feature) => !OVERRIDDEN_KEYS.has(feature.key),
    ),
    HeadingFeature({ enabledHeadingSizes: ["h2", "h3", "h4"] }),
    BlockquoteFeature(),
    HorizontalRuleFeature(),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
    EXPERIMENTAL_TableFeature(),
    UploadFeature({
      collections: {
        media: {
          fields: [
            {
              name: "caption",
              type: "text",
            },
          ],
        },
      },
    }),
    BlocksFeature({
      blocks: [CalloutBlock, CodeBlock, EmbedBlock],
    }),
  ],
});
