import type { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
  slug: "users",
  labels: {
    singular: "Team Login",
    plural: "Team Logins",
  },
  admin: {
    useAsTitle: "email",
    group: "People & Setup",
  },
  auth: true,
  fields: [
    {
      name: "name",
      type: "text",
    },
  ],
};
