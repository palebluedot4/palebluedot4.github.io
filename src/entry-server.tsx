import { prerender } from "react-dom/static";
import { Root } from "./App.tsx";

// Renders the page to static HTML at build time; scripts/prerender.ts writes
// the result into dist/index.html.
export async function render(): Promise<string> {
  const { prelude } = await prerender(<Root />);
  return new Response(prelude).text();
}
