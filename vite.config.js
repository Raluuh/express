import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { handleExchangeRateRequest } from "./server/exchangeRateHandler.js";

function exchangeRateApiPlugin() {
  function useApiMiddleware(server) {
    server.middlewares.use((request, response, next) => {
      const pathname = (request.url ?? "/").split("?")[0];
      if (pathname !== "/api/exchange-rate") {
        next();
        return;
      }
      void handleExchangeRateRequest(request, response);
    });
  }

  return {
    name: "ndinga-exchange-rate-api",
    configurePreviewServer: useApiMiddleware,
    configureServer: useApiMiddleware,
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  if (!process.env.EXCHANGERATE_API_KEY && env.EXCHANGERATE_API_KEY) {
    process.env.EXCHANGERATE_API_KEY = env.EXCHANGERATE_API_KEY;
  }

  return {
    plugins: [react(), exchangeRateApiPlugin()],
  };
});
