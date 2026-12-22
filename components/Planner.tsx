import { useEffect, useRef, useState } from "react";
import { validatePlan, type Plan } from "@/utils/planner";
import { Button } from "./base/buttons/button";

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
            <div className="planner-grid">
                <label>
                    From
                    <input
                        placeholder="MAA or Chennai"
                        value={plan.from}
                        onChange={(e) => set("from", e.target.value)}
                    />
                </label>
                <label>
                    To
                    <input
                        placeholder="BLR or Bengaluru"
                        value={plan.to}
                        onChange={(e) => set("to", e.target.value)}
                    />
                </label>
                <label>
                    First departure
                    <input
                        type="date"
                        value={plan.startDate}
                        onChange={(e) => set("startDate", e.target.value)}
                    />
                </label>
                <label>
                    Last departure
                    <input
                        type="date"
                        value={plan.endDate}
                        onChange={(e) => set("endDate", e.target.value)}
                    />
                </label>
                <label>
                    Return after (days)
                    <input
                        inputMode="numeric"
                        placeholder="one way"
                        value={plan.stayDays}
                        onChange={(e) =>
                            set("stayDays", e.target.value.replace(/\D/g, ""))
                        }
                    />
                </label>
                <label>
                    Currency
                    <input
                        placeholder="INR"
                        maxLength={3}
                        value={plan.currency}
                        onChange={(e) =>
                            set("currency", e.target.value.toUpperCase())
                        }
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
