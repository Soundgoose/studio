import type { CollectionConfig } from "payload";
import { blogEditor } from "../editor";
import { formatSlug } from "../fields/slug";

export const Newsletters: CollectionConfig = {
  slug: "newsletters",
  labels: {
    singular: "Newsletter Issue",
    plural: "Weekly Digest",
  },
  admin: {
    group: "Editorial",
    useAsTitle: "title",
    defaultColumns: [
      "issueNumber",
      "title",
      "broadcastStatus",
      "_status",
      "publishedAt",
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
              name: "tldr",
              type: "array",
              label: "Part 2: TL;DR / Executive Summary (AEO Focus)",
              admin: {
                description:
                  "2–3 concise bullet points answering the core question for readers and AI engines.",
              },
              fields: [
                {
                  name: "point",
                  type: "text",
                  required: true,
                },
              ],
            },
            {
              name: "personalizedIntro",
              type: "textarea",
              label: "Part 2: Personalized Intro",
              admin: {
                description:
                  "Brief human take on a current industry trend, acoustic shift, or first-hand test result.",
              },
            },
            {
              name: "fullBody",
              type: "richText",
              label: "Part 3: Main Feature / Deep Dive",
              editor: blogEditor,
            },
            {
              name: "quickBites",
              type: "array",
              label: "Part 4: Quick Bites / Curated Signals",
              labels: {
                singular: "Signal",
                plural: "Signals",
              },
              fields: [
                {
                  name: "title",
                  type: "text",
                  required: true,
                },
                {
                  name: "testedObservation",
                  type: "textarea",
                  label: "What Was Tested / Observed",
                  required: true,
                },
                {
                  name: "recommendation",
                  type: "textarea",
                  label: "What We Recommend",
                  required: true,
                },
                {
                  name: "link",
                  type: "text",
                  label: "Reference URL (Optional)",
                },
              ],
            },
            {
              name: "actionableNextStep",
              type: "textarea",
              label: "Part 5: Actionable Next Step",
            },
            {
              type: "row",
              fields: [
                {
                  name: "canonicalCtaLabel",
                  type: "text",
                  label: "CTA Button Label",
                  defaultValue: "Try Sound Goose Canvas",
                },
                {
                  name: "canonicalCtaUrl",
                  type: "text",
                  label: "CTA Destination URL",
                  defaultValue: "/#waitlist",
                },
              ],
            },
          ],
        },
        {
          label: "Email & Broadcast",
          fields: [
            {
              name: "emailSubject",
              type: "text",
              label: "Email Subject Line",
              required: true,
            },
            {
              name: "emailExcerpt",
              type: "textarea",
              label: "Partial Email Teaser",
              required: true,
              admin: {
                description:
                  "Teaser included in the email before the 'Read More on Sound Goose' button.",
              },
            },
            {
              name: "broadcastSentAt",
              type: "date",
              label: "Broadcast Sent At",
              admin: {
                readOnly: true,
                date: {
                  pickerAppearance: "dayAndTime",
                },
              },
            },
            {
              name: "broadcastResendId",
              type: "text",
              label: "Resend Broadcast ID",
              admin: {
                readOnly: true,
              },
            },
          ],
        },
        {
          label: "SEO & Metadata",
          fields: [
            {
              name: "metaDescription",
              type: "textarea",
              label: "Meta Description (SEO)",
              maxLength: 170,
              admin: {
                description:
                  "Keep under 160 characters for optimal search display.",
              },
            },
          ],
        },
      ],
    },
    {
      name: "issueNumber",
      type: "number",
      required: true,
      min: 1,
      admin: {
        position: "sidebar",
        step: 1,
      },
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
      name: "broadcastStatus",
      type: "select",
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Ready to Broadcast", value: "ready" },
        { label: "Broadcast Sent", value: "sent" },
      ],
      admin: {
        position: "sidebar",
      },
    },
  ],
};
