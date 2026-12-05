import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path, { extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { handleExchangeRateRequest } from "./exchangeRateHandler.js";

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const distDirectory = path.resolve(serverDirectory, "../dist");
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new RangeError("PORT must be an integer from 0 to 65535.");
}
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

function sendText(response, statusCode, message) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(message);
}

async function serveFrontend(request, response, pathname) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    sendText(response, 405, "Method not allowed.");
    return;
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    sendText(response, 400, "Invalid URL path.");
    return;
  }

  const requestedFile = path.resolve(distDirectory, `.${decodedPath}`);
  if (
    requestedFile !== distDirectory &&
    !requestedFile.startsWith(`${distDirectory}${sep}`)
  ) {
    sendText(response, 400, "Invalid URL path.");
    return;
  }

  let fileToServe = requestedFile;
  try {
    const fileInfo = await stat(requestedFile);
    if (!fileInfo.isFile()) {
      fileToServe = path.join(distDirectory, "index.html");
    }
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "ENOTDIR") {
      sendText(response, 500, "Unable to read the requested file.");
      return;
    }
    if (extname(decodedPath)) {
      sendText(response, 404, "File not found.");
      return;
    }
    fileToServe = path.join(distDirectory, "index.html");
  }

  let content;
  try {
    content = await readFile(fileToServe);
  } catch (error) {
    if (error.code === "ENOENT") {
      sendText(response, 503, "Build the frontend before starting the server.");
      return;
    }
    sendText(response, 500, "Unable to read the requested file.");
    return;
  }

  response.writeHead(200, {
    "Cache-Control": fileToServe.includes(`${sep}assets${sep}`)
      ? "public, max-age=31536000, immutable"
      : "no-cache",
    "Content-Type":
      contentTypes[extname(fileToServe).toLowerCase()] ??
      "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(request.method === "HEAD" ? undefined : content);
}

const server = createServer(async (request, response) => {
  let url;
  try {
    url = new URL(
      request.url ?? "/",
      `http://${request.headers.host ?? "localhost"}`,
    );
  } catch {
    sendText(response, 400, "Invalid request URL.");
    return;
  }

  if (url.pathname === "/api/exchange-rate") {
    await handleExchangeRateRequest(request, response);
    return;
  }
  if (url.pathname.startsWith("/api/")) {
    sendText(response, 404, "API route not found.");
    return;
  }

  await serveFrontend(request, response, url.pathname);
});

server.on("error", (error) => {
  console.error(`HTTP server failed: ${error.message}`);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`NDINGA server listening on http://${host}:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    server.close(() => process.exit(0));
  });
}
