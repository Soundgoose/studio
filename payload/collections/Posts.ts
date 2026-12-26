import type { CollectionConfig } from "payload";
import { blogEditor } from "../editor";
import { formatSlug } from "../fields/slug";

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: {
    singular: "Blog Post",
    plural: "Blog Posts (Liner Notes)",
  },
  admin: {
    group: "Editorial",
    useAsTitle: "title",
    defaultColumns: ["title", "author", "_status", "publishedAt"],
  },
  access: {
    read: ({ req }) => {
      if (req.user) return true;
      return {
        _status: {
          equals: "published",
        },
      };
    },
  },
  versions: {
    drafts: {
      autosave: {
        interval: 2000,
      },
    },
    maxPerDoc: 25,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Content",
          fields: [
            {
              name: "coverImage",
              type: "upload",
              relationTo: "media",
              label: "Cover Image",
            },
            {
              name: "excerpt",
              type: "textarea",
              label: "Excerpt / Summary",
              maxLength: 300,
              admin: {
                description:
                  "Brief summary used for SEO metadata and card previews (max 300 chars).",
              },
            },
            {
              name: "body",
              type: "richText",
              label: "Body Content",
              editor: blogEditor,
            },
          ],
        },
        {
          label: "SEO",
          fields: [
            {
              name: "seo",
              type: "group",
              label: "SEO Metadata Overrides",
              fields: [
                {
                  name: "metaTitle",
                  type: "text",
                  label: "Meta Title",
                },
                {
                  name: "metaDescription",
                  type: "textarea",
                  label: "Meta Description",
                },
                {
                  name: "canonicalUrl",
                  type: "text",
                  label: "Canonical URL",
                },
              ],
            },
          ],
        },
      ],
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
      name: "author",
      type: "relationship",
      relationTo: "authors",
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "categories",
      type: "relationship",
      relationTo: "categories",
      hasMany: true,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "publishedAt",
      type: "date",
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: "sidebar",
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
  ],
};
