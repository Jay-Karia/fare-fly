export interface QueryFlightParams {
    from: string;
    to: string;
    departureDateRange: {
        start: string;
        end: string;
    };
    returnDate?: string;
}

export type ConfigType = {
    market: string;
};
