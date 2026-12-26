import { type SchemaTypeDefinition } from "sanity";
import { blockContentType } from "./blockContentType";
import { tableType } from "./tableType";
import { authorType } from "./authorType";
import { categoryType } from "./categoryType";
import { postType } from "./postType";
import { newsletterType } from "./newsletterType";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    tableType,
    blockContentType,
    authorType,
    categoryType,
    postType,
    newsletterType,
  ],
};
