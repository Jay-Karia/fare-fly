import fs from "node:fs";
import { parse } from "csv-parse/sync";

const URL = "https://davidmegginson.github.io/ourairports-data/airports.csv";
const OUT = "data/airports.json";

// Download the data from OurAirports
console.log("Downloading airports.csv...");
const res = await fetch(URL);
if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`);

// Parse the data
const rows = parse(await res.text(), { columns: true, skip_empty_lines: true });

// Filter and keep only required fields
const airports = rows
    .filter(
        (r) =>
            r.iata_code &&
            r.scheduled_service === "yes" &&
            r.type.endsWith("_airport"),
    )
    .map((r) => ({
        iata: r.iata_code,
        name: r.name,
        city: r.municipality || r.name,
        country: new Intl.DisplayNames(["en"], { type: "region" }).of(
            r.iso_country,
        ),
    }));

// Check if the data is loaded correctly
if (airports.length < 1000) {
    throw new Error(`Only ${airports.length} airports found. Aborting.`);
}

// Save the file
fs.mkdirSync("data", { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(airports));

// Delete .csv files
for (const file of fs.readdirSync("data")) {
    if (file.endsWith(".csv")) {
        fs.unlinkSync(`data/${file}`);
        console.log(`Deleted data/${file}`);
    }
}

console.log(`Saved ${airports.length} airports to ${OUT}`);
