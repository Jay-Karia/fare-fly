import type { useAirportField } from "@/hooks/use-airport-field";

export function AirportSuggestions({
    field,
}: {
    field: ReturnType<typeof useAirportField>;
}) {
    if (!field.open) return null;
    return (
        <ul
            role="listbox"
            className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg"
        >
            {field.suggestions.map((a, i) => (
                <li
                    key={a.iata}
                    role="option"
                    aria-selected={i === field.active}
                    onMouseDown={(e) => {
                        e.preventDefault();
                        field.select(a);
                    }}
                    onMouseEnter={() => field.setActive(i)}
                    className={`cursor-pointer px-3 py-2 ${i === field.active ? "bg-gray-100" : ""}`}
                >
                    <div className="text-sm text-gray-700">
                        {a.city}, {a.country}
                    </div>
                    <div className="text-xs text-gray-500">
                        {a.iata} · {a.name}
                    </div>
                </li>
            ))}
        </ul>
    );
}
