const GRAMS_PER_TROY_OUNCE = 31.1035
const CACHE_MS = 10 * 60 * 1000

let cachedData = null
let cachedAt = 0

async function fetchJson(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!response.ok) {
        throw new Error(`${new URL(url).hostname} returned ${response.status}`)
    }
    return response.json()
}

function positiveNumber(value, name) {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
        throw new Error(`Invalid ${name}`)
    }
    return value
}

async function loadRates() {
    const [gold, silver, fx] = await Promise.all([
        fetchJson("https://api.gold-api.com/price/XAU"), // USD per troy ounce
        fetchJson("https://api.gold-api.com/price/XAG"), // USD per troy ounce
        fetchJson("https://open.er-api.com/v6/latest/USD"),
    ])

    const usdToInr = positiveNumber(fx.rates?.INR, "USD to INR rate")
    const toInrPerGram = (usdPerOunce) =>
        ((usdPerOunce * usdToInr) / GRAMS_PER_TROY_OUNCE).toFixed(2)

    // Date the response by the older of the two prices.
    const priceTimes = [gold.updatedAt, silver.updatedAt].map((time) =>
        positiveNumber(Date.parse(time), "price time")
    )
    const updatedAt = new Date(Math.min(...priceTimes))

    return {
        gold: toInrPerGram(positiveNumber(gold.price, "gold price")),
        silver: toInrPerGram(positiveNumber(silver.price, "silver price")),
        updated: updatedAt.toDateString(),
        updatedAt: updatedAt.toISOString(),
    }
}

export default async function handler(req, res) {
    // Allow all origins (for Framer)
    res.setHeader("Access-Control-Allow-Origin", "*")
    res.setHeader("Access-Control-Allow-Methods", "GET")

    if (cachedData && Date.now() - cachedAt < CACHE_MS) {
        return res.status(200).json(cachedData)
    }

    try {
        cachedData = await loadRates()
        cachedAt = Date.now()
        return res.status(200).json(cachedData)
    } catch (error) {
        console.error("Could not load rates:", error)

        // Older prices still carry their real date, so they are better than nothing.
        if (cachedData) {
            return res.status(200).json(cachedData)
        }
        return res.status(502).json({ error: "Rates are unavailable right now" })
    }
}
