import type { Block } from "payload";

export const CalloutBlock: Block = {
  slug: "callout",
  labels: {
    singular: "Callout Box",
    plural: "Callout Boxes",
  },
  fields: [
    {
      name: "tone",
      type: "select",
      defaultValue: "info",
      required: true,
      options: [
        { label: "Info", value: "info" },
        { label: "Tip", value: "tip" },
        { label: "Warning", value: "warning" },
        { label: "Note", value: "note" },
      ],
    },
    {
      name: "title",
      type: "text",
      label: "Title (Optional)",
    },
    {
      name: "body",
      type: "textarea",
      required: true,
    },
  ],
};
