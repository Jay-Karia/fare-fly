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

const now = today(getLocalTimeZone());
const MAX_DAYS_RANGE = 20;

export default function Home() {
    const [value, setValue] = useState<{
        start: DateValue;
        end: DateValue;
    } | null>({
        start: now,
        end: now.add({ days: 7 }),
    });

    const [isDateRangeError, setIsDateRangeError] = useState(false);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isDateRangeError) {
            alert(`Please select a valid date range (maximum ${MAX_DAYS_RANGE} days).`);
            return;
        }
        alert("Form submitted successfully!");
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
            <div className="w-full flex justify-center">
                <form
                    className="mt-12 w-3/4 flex gap-4 items-center"
                    onSubmit={(e) => handleSubmit(e)}
                >
                    <Input
                        isRequired
                        size="lg"
                        icon={FaRegCircle}
                        className="w-1/2"
                        placeholder="Where from?"
                        tooltip="Enter the departure location for your flight."
                    />
                    <Input
                        isRequired
                        size="lg"
                        icon={IoMdPin}
                        className="w-1/2"
                        placeholder="Where to?"
                        tooltip="Enter the destination location for your flight."
                    />
                    <DateRangePicker
                        size="lg"
                        aria-label="Departure dates"
                        shouldCloseOnSelect={false}
                        value={value}
                        onChange={setValue}
                        minValue={now}
                        maxValue={now.add({ months: 2 })}
                        validate={(value) => {
                            if (value?.start && value?.end) {
                                const diff =
                                    value.end
                                        .toDate(getLocalTimeZone())
                                        .getTime() -
                                    value.start
                                        .toDate(getLocalTimeZone())
                                        .getTime();
                                const diffInDays = diff / (1000 * 60 * 60 * 24);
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
                    <Button
                        size="lg"
                        className="flex gap-2"
                        iconTrailing={IoSearch}
                        type="submit"
                    >
                        Search
                    </Button>
                </form>
            </div>
            <footer className="mt-auto mb-4 text-gray-500 text-sm w-full">
                <Footer />
            </footer>
        </div>
    );
}
