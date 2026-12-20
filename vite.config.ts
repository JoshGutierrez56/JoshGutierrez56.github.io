import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite's preview MIME table leaves the spreadsheet type blank. Let Vite
// continue to serve the file, including its normal range and cache handling.
const workbookHeaders = ({ middlewares }: Pick<import("vite").PreviewServer, "middlewares">) => {
  middlewares.use((req, res, next) => {
    if (req.url?.split("?", 1)[0] === "/assets/josh-gutierrez-curve-risk.xlsx") {
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    }
    next();
  });
};

export default defineConfig({
  plugins: [react(), {
    name: "curve-workbook-headers",
    configureServer: workbookHeaders,
    configurePreviewServer: workbookHeaders,
  }],
  base: "/",
});
