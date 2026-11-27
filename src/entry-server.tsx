import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import App from "./App.tsx";

// Renders the page to static HTML at build time; scripts/prerender.ts writes
// the result into dist/index.html.
export async function render(): Promise<string> {
  const { prelude } = await prerender(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  return new Response(prelude).text();
}
