// @ts-check
// html-validate's configuration for the built dist/index.html. JavaScript
// rather than JSON, so each rule can keep its reason beside it; defineConfig
// and @ts-check give editors the completion and checking the JSON schema
// gave. html-validate still validates the result against its schema.
import { defineConfig } from "html-validate";

export default defineConfig({
  // The <head> comes from index.html, which Prettier formats, so the
  // prettier preset turns off the style rules Prettier decides: attribute
  // quotes, the doctype's case and self-closing void elements.
  extends: ["html-validate:recommended", "html-validate:prettier"],
  rules: {
    // React renders the dateTime prop of <time> as a camelCase dateTime
    // attribute. HTML attribute names are case-insensitive, so the page is
    // valid either way.
    "attr-case": ["error", { style: ["lowercase", "camelcase"] }],
    // no-raw-characters runs at the recommended default, not relaxed: React
    // escapes every "&" in text and attributes, so the page has no bare "&"
    // for relaxed mode to allow, as the hand-written page once did.
  },
});
