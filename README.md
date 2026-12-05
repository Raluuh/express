# NDINGA

## Run locally

1. Copy `.env.example` to `.env` and set `EXCHANGERATE_API_KEY` from the
   [ExchangeRate-API dashboard](https://app.exchangerate-api.com/).
2. Run `npm run dev`. Vite serves the frontend and the `/api/exchange-rate`
   development route.

For production, run `npm run build`, set `EXCHANGERATE_API_KEY` in the
deployment environment, then run `npm start`. The Node server serves the
frontend build and the exchange-rate API from the same origin. It listens on
`PORT` (default `3000`) and `HOST` (default `0.0.0.0`).

## Exchange rates

The Node API requests USD rates from
[ExchangeRate-API](https://www.exchangerate-api.com/docs/standard-requests).
The API key is read only by the server and must never use a `VITE_` prefix.
The backend caches rates until the provider's announced next update; the
frontend checks the backend on load and every 30 minutes. The provider updates
its free plan once per day, so polling does not imply a new market rate every
30 minutes.

Without a configured key or while the provider is unavailable, the endpoint
returns an error and the UI clearly indicates that it is showing the saved or
indicative demo rate. Displayed conversions are informational and are not
transaction quotes.
