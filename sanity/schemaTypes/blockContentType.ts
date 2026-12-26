import { defineType, defineArrayMember, defineField } from "sanity";

export const blockContentType = defineType({
  title: "Block Content",
  name: "blockContent",
  type: "array",
  of: [
    defineArrayMember({
      title: "Block",
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "H1", value: "h1" },
        { title: "H2", value: "h2" },
        { title: "H3", value: "h3" },
        { title: "H4", value: "h4" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullet", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Strong", value: "strong" },
          { title: "Emphasis", value: "em" },
          { title: "Underline", value: "underline" },
          { title: "Strike", value: "strike-through" },
          { title: "Code", value: "code" },
          { title: "Highlight", value: "highlight" },
          { title: "Superscript", value: "sup" },
          { title: "Subscript", value: "sub" },
        ],
        annotations: [
          {
            title: "URL",
            name: "link",
            type: "object",
            fields: [
              {
                title: "URL",
                name: "href",
                type: "url",
                validation: (rule) =>
                  rule.uri({
                    scheme: ["http", "https", "mailto", "tel"],
                    allowRelative: true,
                  }),
              },
              {
                title: "Open in new tab",
                name: "blank",
                type: "boolean",
                initialValue: false,
              },
            ],
          },
          {
            title: "Internal Link",
            name: "internalLink",
            type: "object",
            fields: [
              {
                title: "Reference",
                name: "reference",
                type: "reference",
                to: [{ type: "post" }, { type: "newsletter" }],
              },
            ],
          },
        ],
      },
    }),
    defineArrayMember({
      type: "table",
    }),
    defineArrayMember({
      type: "code",
      options: {
        withFilename: true,
      },
    }),
    defineArrayMember({
      type: "image",
      options: { hotspot: true },
      fields: [
        {
          name: "alt",
          type: "string",
          title: "Alternative Text",
        },
        {
          name: "caption",
          type: "string",
          title: "Caption",
        },
      ],
    }),
    defineArrayMember({
      name: "callout",
      title: "Callout Box",
      type: "object",
      fields: [
        defineField({
          name: "tone",
          title: "Tone",
          type: "string",
          options: {
            list: [
              { title: "Info", value: "info" },
              { title: "Tip", value: "tip" },
              { title: "Warning", value: "warning" },
              { title: "Note", value: "note" },
            ],
            layout: "radio",
          },
          initialValue: "info",
        }),
        defineField({
          name: "title",
          title: "Title (Optional)",
          type: "string",
        }),
        defineField({
          name: "body",
          title: "Text",
          type: "text",
          rows: 3,
          validation: (rule) => rule.required(),
        }),
      ],
      preview: {
        select: { title: "title", subtitle: "body", tone: "tone" },
        prepare({ title, subtitle, tone }) {
          return {
            title: title || `${(tone || "info").toUpperCase()} Callout`,
            subtitle,
          };
        },
      },
    }),
    defineArrayMember({
      name: "embed",
      title: "Embed / Video",
      type: "object",
      fields: [
        defineField({
          name: "url",
          title: "URL (YouTube, Vimeo, Audio, etc.)",
          type: "url",
          validation: (rule) => rule.required().uri({ scheme: ["http", "https"] }),
        }),
        defineField({
          name: "caption",
          title: "Caption (Optional)",
          type: "string",
        }),
      ],
      preview: {
        select: { title: "caption", subtitle: "url" },
        prepare({ title, subtitle }) {
          return {
            title: title || "Embed",
            subtitle,
          };
        },
      },
    }),
    defineArrayMember({
      name: "divider",
      title: "Horizontal Divider",
      type: "object",
      fields: [
        defineField({
          name: "style",
          title: "Style",
          type: "string",
          options: {
            list: [
              { title: "Line", value: "line" },
              { title: "Space", value: "space" },
            ],
            layout: "radio",
          },
          initialValue: "line",
        }),
      ],
      preview: {
        select: { style: "style" },
        prepare({ style }) {
          return {
            title: style === "space" ? "Spacer" : "Horizontal Divider",
          };
        },
      },
    }),
  ],
});
