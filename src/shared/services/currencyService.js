export class CurrencyRateError extends Error {
  constructor(message) {
    super(message);
    this.name = "CurrencyRateError";
  }
}

export async function getRates({ signal } = {}) {
  let response;
  try {
    response = await fetch("/api/exchange-rate", {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }
    if (error instanceof TypeError) {
      throw new CurrencyRateError("The exchange-rate API could not be reached.");
    }
    throw error;
  }

  const contentType = response.headers.get("content-type");
  if (!response.ok) {
    if (contentType?.includes("application/json")) {
      let payload;
      try {
        payload = await response.json();
      } catch (error) {
        if (!(error instanceof SyntaxError)) {
          throw error;
        }
      }
      if (typeof payload?.error === "string" && payload.error.trim()) {
        throw new CurrencyRateError(payload.error);
      }
    }
    throw new CurrencyRateError(`The exchange-rate API returned HTTP ${response.status}.`);
  }
  if (!contentType?.includes("application/json")) {
    throw new CurrencyRateError(
      "The exchange-rate endpoint must return JSON from /api/exchange-rate.",
    );
  }

  let rates;
  try {
    rates = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new CurrencyRateError("The exchange-rate API returned invalid JSON.");
    }
    throw error;
  }

  const usdRate = Number(rates?.USD);
  const tzsRate = Number(rates?.TZS);
  if (
    !rates ||
    typeof rates !== "object" ||
    Array.isArray(rates) ||
    usdRate !== 1 ||
    !Number.isFinite(tzsRate) ||
    tzsRate <= 0
  ) {
    throw new CurrencyRateError(
      "The exchange-rate API must return USD: 1 and a positive TZS rate.",
    );
  }

  if (
    rates.lastUpdated !== undefined &&
    (typeof rates.lastUpdated !== "string" ||
      !Number.isFinite(Date.parse(rates.lastUpdated)))
  ) {
    throw new CurrencyRateError(
      "The exchange-rate API returned an invalid update timestamp.",
    );
  }

  return {
    USD: 1,
    TZS: tzsRate,
    ...(rates.lastUpdated ? { lastUpdated: rates.lastUpdated } : {}),
  };
}
