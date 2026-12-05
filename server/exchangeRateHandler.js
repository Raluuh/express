import {
  ExchangeRateProviderError,
  getExchangeRates,
} from "./exchangeRateService.js";

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(payload));
}

export async function handleExchangeRateRequest(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    sendJson(response, 405, { error: "Method not allowed." });
    return;
  }

  try {
    const rates = await getExchangeRates();
    sendJson(response, 200, rates);
  } catch (error) {
    if (error instanceof ExchangeRateProviderError) {
      sendJson(response, 503, { error: error.message });
      return;
    }

    console.error("Unexpected exchange-rate handler failure.");
    sendJson(response, 500, {
      error: "The exchange-rate service failed unexpectedly.",
    });
  }
}
