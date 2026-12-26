import type { Block } from "payload";

export const EmbedBlock: Block = {
  slug: "embed",
  labels: {
    singular: "Embed / Video / Audio",
    plural: "Embeds",
  },
  fields: [
    {
      name: "url",
      type: "text",
      label: "URL (YouTube, Vimeo, SoundCloud, etc.)",
      required: true,
      validate: (value: string | null | undefined) => {
        if (!value) return "URL is required";
        try {
          const parsed = new URL(value);
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return "URL must start with http:// or https://";
          }
          return true;
        } catch {
          return "Enter a valid URL";
        }
      },
    },
    {
      name: "caption",
      type: "text",
      label: "Caption (Optional)",
    },
  ],
};
