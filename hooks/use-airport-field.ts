import { useMemo, useState } from "react";
import {
    ALL_AIRPORTS,
    type Airport,
    searchAirports,
} from "@/lib/search-airports";

const POPULAR = ["DEL", "BOM", "MAA", "BLR"];
const popular = POPULAR.map((c) =>
    ALL_AIRPORTS.find((a) => a.iata === c),
).filter(Boolean) as Airport[];

export const labelOf = (a: Airport) => `${a.city} (${a.iata})`;

export function useAirportField() {
    const [text, setText] = useState("");
    const [selected, setSelected] = useState<Airport | null>(null);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);

    const suggestions = useMemo(() => {
        const untouched =
            !text.trim() || (selected && text === labelOf(selected));
        return untouched ? popular : searchAirports(text);
    }, [text, selected]);

    function select(a: Airport) {
        setSelected(a);
        setText(labelOf(a));
        setOpen(false);
    }

    function onTextChange(value: string) {
        setText(value);
        setSelected(null);
        setActive(0);
        setOpen(true);
    }

    function onKeyDown(e: React.KeyboardEvent) {
        if (!open) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => Math.min(i + 1, suggestions.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
        } else if (e.key === "Enter" && suggestions[active]) {
            e.preventDefault();
            select(suggestions[active]);
        } else if (e.key === "Escape") {
            setOpen(false);
        }
    }

    return {
        text,
        selected,
        suggestions,
        active,
        setActive,
        select,
        open: open && suggestions.length > 0,
        onTextChange,
        onKeyDown,
        onFocus: () => setOpen(true),
        onBlur: () => setOpen(false),
    };
}
