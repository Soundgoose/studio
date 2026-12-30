import type { CollectionConfig } from "payload";
import { blogEditor } from "../editor";
import { formatSlug } from "../fields/slug";

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: {
    singular: "Blog",
    plural: "Blogs",
  },
  admin: {
    group: "Content",
    useAsTitle: "title",
    defaultColumns: ["title", "author", "featured", "_status", "publishedAt"],
  },
  hooks: {
    afterChange: [
      async ({ doc, req, context }) => {
        if (context?.skipUnfeature) return doc;
        if (doc.featured && doc._status === "published") {
          const others = await req.payload.find({
            collection: "posts",
            where: {
              and: [
                { id: { not_equals: doc.id } },
                { featured: { equals: true } },
              ],
            },
            limit: 50,
            depth: 0,
            req,
          });
          for (const other of others.docs) {
            await req.payload.update({
              collection: "posts",
              id: other.id,
              data: { featured: false },
              context: { skipUnfeature: true },
              req,
            });
          }
        }
        return doc;
      },
    ],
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
    {
      name: "featured",
      type: "checkbox",
      label: "Featured",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Show this post in the featured hero section on the blog page. Publishing another featured post automatically unfeatures the previous one.",
      },
    },
  ],
};
