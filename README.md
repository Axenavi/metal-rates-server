# metal-rates-server

A small serverless API, hosted on Vercel, that returns gold and silver prices per gram in Indian rupees. It allows requests from any website, so it can feed a Framer site directly.

## Usage

```
GET https://metal-rates-server.vercel.app/api/rates
```

| Field | Meaning |
| --- | --- |
| `gold` | Gold price per gram, in INR |
| `silver` | Silver price per gram, in INR |
| `updated` | The date the exchange rate was last fetched |

## Where the numbers come from

- **Exchange rate:** USD to INR from [open.er-api.com](https://open.er-api.com), cached for the day.
- **Metal prices:** fixed USD values set in `api/rates.js`. They are not live, so don't use this API for buying or selling.

## Next step

Replace the fixed metal prices with a live price source.
