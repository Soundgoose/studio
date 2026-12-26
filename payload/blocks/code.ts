import type { Block } from "payload";

export const CodeBlock: Block = {
  slug: "code",
  labels: {
    singular: "Code Snippet",
    plural: "Code Snippets",
  },
  fields: [
    {
      name: "filename",
      type: "text",
      label: "Filename (Optional)",
    },
    {
      name: "language",
      type: "select",
      defaultValue: "typescript",
      options: [
        { label: "TypeScript", value: "typescript" },
        { label: "JavaScript", value: "javascript" },
        { label: "Python", value: "python" },
        { label: "Bash / Shell", value: "bash" },
        { label: "JSON", value: "json" },
        { label: "CSS", value: "css" },
        { label: "HTML", value: "html" },
        { label: "SQL", value: "sql" },
        { label: "Plain Text", value: "text" },
      ],
    },
    {
      name: "code",
      type: "code",
      required: true,
    },
  ],
};
