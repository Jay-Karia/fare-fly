import airports from "../data/airports.json";

export type Airport = (typeof airports)[number];
export const ALL_AIRPORTS: Airport[] = airports;

export function searchAirports(query: string, max = 8): Airport[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const score = (a: Airport) => {
        if (a.iata.toLowerCase() === q) return 0;
        if (a.city.toLowerCase().startsWith(q)) return 1;
        if (a.name.toLowerCase().includes(q)) return 2;
        if (a.country.toLowerCase().startsWith(q)) return 3;
        return null;
    };
    return ALL_AIRPORTS.map((a) => ({ a, s: score(a) }))
        .filter((x) => x.s !== null)
        .sort((x, y) => x.s! - y.s!)
        .slice(0, max)
        .map((x) => x.a);
}
