"use server";

import { CONFIG } from "@/config";
import { QueryFlightParams } from "@/types";

export async function queryFlights(params: QueryFlightParams) {
    const apiKey: string = process.env.IGNAV_API_KET as string;

    const response = await fetch(`${process.env.API_BASE_URL}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
        },
        body: JSON.stringify({
            origin: params.from,
            destination: params.to,
            departure_date_range: {
                start: params.departureDateRange.start,
                end: params.departureDateRange.end,
            },
            carry_on_bags: 1,
            checked_bags: 1,
            market: CONFIG.market,
        }),
    })
        .then((res) => res.json())
        .then((data) => {
            console.log("Flight query response:", data);
            return data;
        })
        .catch((error) => {
            console.error("Error querying flights:", error);
            throw error;
        });

    return response;
}
