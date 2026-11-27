import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles.css";
import { Root } from "./App.tsx";

const container = document.getElementById("root")!;

// The build prerenders the page into #root, so the client hydrates it; the
// dev server serves index.html with only the placeholder, so it renders.
if (import.meta.env.DEV) {
  createRoot(container).render(<Root />);
} else {
  hydrateRoot(container, <Root />);
}
