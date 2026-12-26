import type { CollectionConfig } from "payload";

export const Media: CollectionConfig = {
  slug: "media",
  admin: {
    group: "Editorial",
    useAsTitle: "alt",
  },
  access: {
    read: () => true,
  },
  upload: {
    mimeTypes: ["image/*", "audio/*", "video/*"],
    imageSizes: [
      {
        name: "thumbnail",
        width: 400,
        height: 300,
        position: "centre",
      },
      {
        name: "card",
        width: 800,
        height: 500,
        position: "centre",
      },
      {
        name: "hero",
        width: 1600,
        height: 900,
        position: "centre",
      },
    ],
    adminThumbnail: "thumbnail",
  },
  fields: [
    {
      name: "alt",
      type: "text",
      label: "Alternative Text",
      required: true,
    },
    {
      name: "caption",
      type: "text",
      label: "Caption (Optional)",
    },
  ],
};
