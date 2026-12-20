import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// TantuUI token + component CSS is injected into this file by the @tantuui/tokens/vite plugin.
import "@tantuui/tokens/css/base";
import "./styles/theme.generated.css";
import "./styles/app.css";
import { ThemeProvider } from "./app/providers/Theme";
import { App } from "./app/App";
import { DemoDataProvider } from "./app/providers/DemoData";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
      <DemoDataProvider>
        <App />
      </DemoDataProvider>
    </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
