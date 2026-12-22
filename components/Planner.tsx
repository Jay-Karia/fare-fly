import { useEffect, useRef, useState } from "react";
import { validatePlan, type Plan } from "@/utils/planner";
import { Button } from "./base/buttons/button";
import { Input } from "@/components/base/input/input";

interface Props {
    stored: Plan;
    storedReady: boolean;
    maxTabs: number;
    busy: boolean;
    onRun: (plan: Plan) => void;
}

export function Planner({ stored, storedReady, maxTabs, busy, onRun }: Props) {
    const [plan, setPlan] = useState<Plan>(stored);
    const seeded = useRef(false);
    useEffect(() => {
        if (storedReady && !seeded.current) {
            seeded.current = true;
            setPlan(stored);
        }
    }, [storedReady, stored]);

    const set = <K extends keyof Plan>(k: K, v: Plan[K]) =>
        setPlan((p) => ({ ...p, [k]: v }));
    const { errors, dates } = validatePlan(plan, maxTabs);
    const touched = plan.from || plan.to || plan.startDate || plan.endDate;

    return (
        <section className="planner" aria-label="Trip planner">
            <h2>Plan a trip</h2>
            <div className="planner-grid mb-8 mt-4">
                <label>
                    From
                    <Input
                        placeholder="MAA or Chennai"
                        value={plan.from}
                        onChange={(e: any) => set("from", e.target.value)}
                    />
                </label>
                <label>
                    To
                    <Input
                        placeholder="BLR or Bengaluru"
                        value={plan.to}
                        onChange={(e: any) => set("to", e.target.value)}
                    />
                </label>
                <label>
                    First departure
                    <Input
                        type="date"
                        value={plan.startDate}
                        onChange={(e: any) => set("startDate", e.target.value)}
                    />
                </label>
                <label>
                    Last departure
                    <Input
                        type="date"
                        value={plan.endDate}
                        onChange={(e: any) => set("endDate", e.target.value)}
                    />
                </label>
            </div>

            <label className="check">
                <input
                    type="checkbox"
                    checked={plan.closeAfter}
                    onChange={(e) => set("closeAfter", e.target.checked)}
                />
                Close the tabs that scanned fine when done
            </label>

            <div className="planner-foot">
                <span
                    className={
                        errors.length && touched ? "status error" : "muted"
                    }
                >
                    {errors.length === 0
                        ? `${dates.length} tab${dates.length === 1 ? "" : "s"} will open, ${dates[0]} to ${dates[dates.length - 1]}`
                        : touched
                          ? errors[0]
                          : "Fill in the trip to open one Google Flights tab per departure date."}
                </span>
                <Button
                    className="primary"
                    isDisabled={busy || errors.length > 0}
                    onClick={() => onRun(plan)}
                >
                    {busy ? "Working…" : "Open tabs & scan"}
                </Button>
            </div>
        </section>
    );
}
