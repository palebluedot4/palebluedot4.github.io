import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles.css";
import App from "./App.tsx";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The build prerenders the page into #root, so the client hydrates it; the
// dev server serves index.html with only the placeholder, so it renders.
if (import.meta.env.DEV) {
  createRoot(root).render(app);
} else {
  hydrateRoot(root, app);
}
