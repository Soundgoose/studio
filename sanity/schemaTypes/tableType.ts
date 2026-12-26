import { defineArrayMember, defineField, defineType } from "sanity";

export const tableType = defineType({
  type: "object",
  name: "table",
  title: "Table",
  fields: [
    defineField({
      type: "number",
      name: "headerRows",
      title: "Header Rows",
      initialValue: 1,
    }),
    defineField({
      type: "array",
      name: "rows",
      title: "Rows",
      of: [
        defineArrayMember({
          type: "object",
          name: "row",
          title: "Row",
          fields: [
            defineField({
              type: "array",
              name: "cells",
              title: "Cells",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "cell",
                  title: "Cell",
                  fields: [
                    defineField({
                      type: "array",
                      name: "value",
                      title: "Value",
                      of: [
                        defineArrayMember({
                          type: "block",
                          styles: [{ title: "Normal", value: "normal" }],
                          lists: [],
                          marks: {
                            decorators: [
                              { title: "Strong", value: "strong" },
                              { title: "Emphasis", value: "em" },
                              { title: "Underline", value: "underline" },
                              { title: "Strike", value: "strike-through" },
                              { title: "Code", value: "code" },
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
                                        scheme: [
                                          "http",
                                          "https",
                                          "mailto",
                                          "tel",
                                        ],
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
                            ],
                          },
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
});
