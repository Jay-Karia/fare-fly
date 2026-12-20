import { loadEnvFile } from "node:process";
loadEnvFile();

const params = new URLSearchParams({
    engine: "google_flights",
    departure_id: "HSR",
    arrival_id: "TRZ",
    outbound_date: "2026-12-29",
    currency: "INR",
    type: "2",
    hl: "en",
    api_key: process.env.SERPAPI_KEY,
});

const res = await fetch(`https://serpapi.com/search?${params}`);
const json = await res.json();

if (!res.ok || json.error) {
    throw new Error(json.error ?? `HTTP ${res.status}`);
}

const best = json.best_flights ?? [];
const other = json.other_flights ?? [];
console.log(`${best.length} best, ${other.length} other`);

for (const it of [...best, ...other]) {
    const first = it.flights[0];
    const last = it.flights[it.flights.length - 1];
    console.log(
        `${first.airline} ${first.flight_number} | ` +
            `${first.departure_airport.time} -> ${last.arrival_airport.time} | ` +
            `${it.layovers?.length ?? 0} stops | ₹${it.price}`,
    );
}
