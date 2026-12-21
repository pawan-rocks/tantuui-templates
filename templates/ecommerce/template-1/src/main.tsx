import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// TantuUI token + component CSS is injected into this file by the @tantuui/tokens/vite plugin.
import "@tantuui/tokens/css/base";
import "./styles/main.scss";
import { App } from "./app/App";
import { ToastProvider } from "./components/common/Toast";
import { StoreProvider } from "./hooks/useCart";
import { ThemeProvider } from "./theme/ThemeProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ToastProvider>
          <StoreProvider>
            <App />
          </StoreProvider>
        </ToastProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
