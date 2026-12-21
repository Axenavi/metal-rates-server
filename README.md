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
| `updated` | The date of the metal prices |
| `updatedAt` | The exact time of the metal prices, in UTC |

## Where the numbers come from

- **Metal prices:** live USD prices from [gold-api.com](https://gold-api.com).
- **Exchange rate:** USD to INR from [open.er-api.com](https://open.er-api.com), updated daily.

Results are cached for 10 minutes. If a source is down, the API returns the last prices it has, with their original time, or a `502` error if it has none.

These are international spot prices. Shops in India charge more, because of import duty, GST and making charges.
