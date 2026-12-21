import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// TantuUI token + component CSS is injected into this file by the @tantuui/tokens/vite plugin.
import "@tantuui/tokens/css/base";
import "./styles/main.scss";
import { App } from "./App";
import { StoreProvider } from "./hooks/useStore";
import { ThemeProvider } from "./theme/ThemeProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <StoreProvider>
          <App />
        </StoreProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
