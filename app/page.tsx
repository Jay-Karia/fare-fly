"use client";
import { DateRangePicker } from "@/components/application/date-picker/date-range-picker";
import { Input } from "@/components/base/input/input";
import Image from "next/image";
import { FaRegCircle } from "react-icons/fa";
import { IoMdPin } from "react-icons/io";
import type { DateValue } from "react-aria-components";
import { useState } from "react";
import { today, getLocalTimeZone } from "@internationalized/date";
import { Button } from "@/components/base/buttons/button";
import { IoSearch } from "react-icons/io5";
import Footer from "@/components/footer";
import { useAirportField } from "@/hooks/use-airport-field";
import { AirportSuggestions } from "@/components/suggestions";
import { queryFlights } from "@/lib/query-airports";
import Particles from "@/components/Particles";

const now = today(getLocalTimeZone());
const MAX_DAYS_RANGE = 31;

export default function Home() {
    const fromField = useAirportField();
    const toField = useAirportField();

    const [value, setValue] = useState<{
        start: DateValue;
        end: DateValue;
    } | null>({
        start: now.add({ days: 1 }),
        end: now.add({ days: 7 }),
    });

    const [isDateRangeError, setIsDateRangeError] = useState(false);
    const [loading, setLoading] = useState(true);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isDateRangeError) {
            alert(
                `Please select a valid date range (maximum ${MAX_DAYS_RANGE} days).`,
            );
            return;
        }
        if (!fromField.selected || !toField.selected) {
            alert("Please choose both destination and source airports.");
            return;
        }

        if (fromField.selected.iata === toField.selected.iata) {
            alert("Origin and destination must be different.");
            return;
        }

        setLoading(true);

        const flights = queryFlights({
            from: fromField.selected.iata,
            to: toField.selected.iata,
            departureDateRange: {
                start:
                    value?.start
                        .toDate(getLocalTimeZone())
                        .toISOString()
                        .split("T")[0] || "",
                end:
                    value?.end
                        .toDate(getLocalTimeZone())
                        .toISOString()
                        .split("T")[0] || "",
            },
        });

        console.log(flights);
    }

    return (
        <div className="flex flex-col items-center min-h-screen">
            <Image
                src="/logo.png"
                alt="Logo"
                height={80}
                width={80}
                className="w-14 h-14 mx-auto mt-10"
            />
            <h1 className="text-2xl font-bold text-center mt-4 text-gray-700">
                FareFly
            </h1>
            <p className="text-center text-gray-500 mt-2">
                Compare flights and fares across a range of dates
            </p>
            <div
            className="-z-10"
                style={{
                    width: "100%",
                    height: "100%",
                    position: "absolute",
                }}
            >
                <Particles
                    particleColors={["#ffffff", "#bcd4ff", "#ffffff"]}
                    particleCount={1600}
                    particleSpread={10}
                    speed={0}
                    particleBaseSize={45}
                    glow={0.6}
                    twinkle={0}
                    moveParticlesOnHover
                    hoverEffect="parallax"
                    sizeRandomness={1}
                    shape="circle"
                    depthOfField={0}
                    connections={false}
                    connectionDistance={110}
                    particleHoverFactor={0.35}
                    hoverRadius={140}
                    drift="forward"
                    driftSpeed={0.4}
                    alphaParticles={false}
                    disableRotation={false}
                    cameraDistance={20}
                    variation={0}
                    opacity={0.5}
                    clickBurst={false}
                    intro
                    lightMode
                />
            </div>
            <div className="w-full flex justify-center px-4">
                <form
                    className="mt-8 md:mt-12 w-full max-w-3xl xl:max-w-none xl:w-3/4 grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 xl:flex xl:items-center"
                    onSubmit={(e) => handleSubmit(e)}
                >
                    <div className="relative w-full xl:flex-1 min-w-0">
                        <Input
                            isRequired
                            size="lg"
                            icon={FaRegCircle}
                            className="w-full"
                            placeholder="Where from?"
                            tooltip="Enter the departure location for your flight."
                            value={fromField.text}
                            onChange={fromField.onTextChange}
                            onFocus={fromField.onFocus}
                            onBlur={fromField.onBlur}
                            onKeyDown={fromField.onKeyDown}
                        />
                        <AirportSuggestions field={fromField} />
                    </div>

                    <div className="relative w-full xl:flex-1 min-w-0">
                        <Input
                            isRequired
                            size="lg"
                            icon={IoMdPin}
                            className="w-full"
                            placeholder="Where to?"
                            tooltip="Enter the destination location for your flight."
                            value={toField.text}
                            onChange={toField.onTextChange}
                            onFocus={toField.onFocus}
                            onBlur={toField.onBlur}
                            onKeyDown={toField.onKeyDown}
                        />
                        <AirportSuggestions field={toField} />
                    </div>

                    <div className="w-full xl:w-auto">
                        <DateRangePicker
                            size="lg"
                            aria-label="Departure dates"
                            shouldCloseOnSelect={false}
                            value={value}
                            onChange={setValue}
                            // minValue={now}
                            // maxValue={now.add({ months: 2 })}
                            validate={(value) => {
                                if (value?.start && value?.end) {
                                    const diff =
                                        value.end
                                            .toDate(getLocalTimeZone())
                                            .getTime() -
                                        value.start
                                            .toDate(getLocalTimeZone())
                                            .getTime();
                                    const diffInDays =
                                        diff / (1000 * 60 * 60 * 24);
                                    if (diffInDays > MAX_DAYS_RANGE) {
                                        setIsDateRangeError(true);
                                        return "Invalid date range";
                                    } else {
                                        setIsDateRangeError(false);
                                        return true;
                                    }
                                }
                                return true;
                            }}
                            isInvalid={isDateRangeError}
                            validationBehavior="native"
                        />
                    </div>

                    <Button
                        size="lg"
                        className="flex gap-2 w-full xl:w-auto justify-center"
                        iconTrailing={IoSearch}
                        type="submit"
                    >
                        Search
                    </Button>
                </form>
            </div>
            <div className="mt-20 w-full border min-h-150 p-4 flex flex-col items-center justify-center mx-auto max-w-3xl xl:max-w-none xl:w-3/4 rounded-lg shadow-md z-2">
                {loading ? (
                    <div
                        className="w-full flex flex-col items-center gap-8"
                        role="status"
                        aria-live="polite"
                    >
                        <div className="flex flex-col items-center gap-3">
                            <div className="h-10 w-10 rounded-full border-4 border-gray-200 border-t-blue-500 animate-spin" />
                            <p className="text-gray-700 font-medium">
                                Searching
                                {fromField.selected && toField.selected
                                    ? ` from ${fromField.selected.iata} to ${toField.selected.iata}`
                                    : ""}
                                ...
                            </p>
                            <p className="text-sm text-gray-400">
                                Checking every date in your range. This may take
                                a few seconds.
                            </p>
                        </div>

                        <div className="w-full max-w-2xl flex flex-col gap-3">
                            {[0, 1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-4 rounded-lg border border-gray-100 p-4 animate-pulse"
                                    style={{ animationDelay: `${i * 150}ms` }}
                                >
                                    <div className="h-10 w-10 rounded-full bg-gray-200" />
                                    <div className="flex-1 flex flex-col gap-2">
                                        <div className="h-3 w-1/3 rounded bg-gray-200" />
                                        <div className="h-3 w-2/3 rounded bg-gray-100" />
                                    </div>
                                    <div className="h-6 w-16 rounded bg-gray-200" />
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <></>
                )}
            </div>
            <footer className="mt-auto mb-4 text-gray-500 text-sm w-full">
                <Footer />
            </footer>
        </div>
    );
}
