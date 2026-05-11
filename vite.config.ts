import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
  import tailwindcss from "@tailwindcss/vite";
  import path from "path";

  export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        // Redirect workspace import to local copy of generated API client
        "@workspace/api-client-react": path.resolve("./src/lib/api-client"),
        "@": path.resolve("./src"),
      },
      dedupe: ["react", "react-dom"],
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
  });
  