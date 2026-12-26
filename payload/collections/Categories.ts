import type { CollectionConfig } from "payload";
import { formatSlug } from "../fields/slug";

export const Categories: CollectionConfig = {
  slug: "categories",
  admin: {
    group: "People & Setup",
    useAsTitle: "title",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: {
        position: "sidebar",
        description: "Auto-generated from title if left blank.",
      },
      hooks: {
        beforeValidate: [formatSlug("title")],
      },
    },
    {
      name: "description",
      type: "textarea",
    },
  ],
};
