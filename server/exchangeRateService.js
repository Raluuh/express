const PROVIDER_URL = "https://v6.exchangerate-api.com/v6";
const REQUEST_TIMEOUT_MS = 10000;
const RETRY_DELAY_MS = 5 * 60 * 1000;
const FALLBACK_REFRESH_DELAY_MS = 24 * 60 * 60 * 1000;

export class ExchangeRateProviderError extends Error {
  constructor(message) {
    super(message);
    this.name = "ExchangeRateProviderError";
  }
}

let cachedRates = null;
let refreshAt = 0;
let retryAt = 0;
let lastRefreshError = null;
let refreshPromise = null;

async function fetchRates() {
  const apiKey = process.env.EXCHANGERATE_API_KEY?.trim();
  if (!apiKey) {
    throw new ExchangeRateProviderError(
      "Set EXCHANGERATE_API_KEY on the Node server to enable live exchange rates.",
    );
  }

  let response;
  try {
    response = await fetch(
      `${PROVIDER_URL}/${encodeURIComponent(apiKey)}/latest/USD`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );
  } catch (error) {
    if (error?.name === "TimeoutError") {
      throw new ExchangeRateProviderError("The exchange-rate provider timed out.");
    }
    if (error instanceof TypeError) {
      throw new ExchangeRateProviderError(
        "The exchange-rate provider could not be reached.",
      );
    }
    throw error;
  }

  if (!response.ok) {
    throw new ExchangeRateProviderError(
      `The exchange-rate provider returned HTTP ${response.status}.`,
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new ExchangeRateProviderError(
        "The exchange-rate provider returned invalid JSON.",
      );
    }
    throw error;
  }

  if (payload?.result !== "success") {
    const reason =
      typeof payload?.["error-type"] === "string"
        ? payload["error-type"]
        : "unknown provider error";
    throw new ExchangeRateProviderError(
      `The exchange-rate provider rejected the request: ${reason}.`,
    );
  }
  if (payload.base_code !== "USD") {
    throw new ExchangeRateProviderError(
      "The exchange-rate provider returned an unexpected base currency.",
    );
  }

  const tzsRate = Number(payload.conversion_rates?.TZS);
  const lastUpdatedSeconds = Number(payload.time_last_update_unix);
  const nextUpdateSeconds = Number(payload.time_next_update_unix);
  const lastUpdatedMilliseconds = lastUpdatedSeconds * 1000;
  const nextUpdateMilliseconds = nextUpdateSeconds * 1000;
  const lastUpdatedDate = new Date(lastUpdatedMilliseconds);
  const nextUpdateDate = new Date(nextUpdateMilliseconds);
  if (
    !Number.isFinite(tzsRate) ||
    tzsRate <= 0 ||
    !Number.isFinite(lastUpdatedMilliseconds) ||
    !Number.isFinite(lastUpdatedDate.getTime()) ||
    !Number.isFinite(nextUpdateMilliseconds) ||
    !Number.isFinite(nextUpdateDate.getTime())
  ) {
    throw new ExchangeRateProviderError(
      "The exchange-rate provider returned incomplete USD/TZS data.",
    );
  }

  return {
    rates: {
      USD: 1,
      TZS: tzsRate,
      lastUpdated: lastUpdatedDate.toISOString(),
    },
    refreshAt:
      nextUpdateMilliseconds > Date.now()
        ? nextUpdateMilliseconds
        : Date.now() + FALLBACK_REFRESH_DELAY_MS,
  };
}

export async function getExchangeRates() {
  const now = Date.now();
  if (cachedRates && now < refreshAt) {
    return cachedRates;
  }
  if (lastRefreshError && now < retryAt) {
    throw new ExchangeRateProviderError(lastRefreshError.message);
  }
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = fetchRates()
    .then(({ rates, refreshAt: nextRefreshAt }) => {
      cachedRates = rates;
      refreshAt = nextRefreshAt;
      retryAt = 0;
      lastRefreshError = null;
      return cachedRates;
    })
    .catch((error) => {
      if (!(error instanceof ExchangeRateProviderError)) {
        throw error;
      }
      retryAt = Date.now() + RETRY_DELAY_MS;
      lastRefreshError = error;
      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}
