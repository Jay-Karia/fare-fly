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

export default function Home() {
    const [value, setValue] = useState<{
        start: DateValue;
        end: DateValue;
    } | null>({
        start: now.subtract({ days: 7 }),
        end: now,
    });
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
            <div className="mt-12 w-3/4 flex gap-4 items-center">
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
                    aria-label="Date range picker"
                    shouldCloseOnSelect={false}
                    value={value}
                    onChange={setValue}
                />
                <Button
                    size="lg"
                    className="flex gap-2"
                    iconTrailing={IoSearch}
                >
                    Search
                </Button>
            </div>
            <footer className="mt-auto mb-4 text-gray-500 text-sm w-full">
                <Footer />
            </footer>
        </div>
    );
}
