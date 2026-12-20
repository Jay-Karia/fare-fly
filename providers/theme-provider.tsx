"use client";

import { ThemeProvider as NextThemeProvider } from "@wrksz/themes/next";
import { type PropsWithChildren } from "react";

export function ThemeProvider({ children }: PropsWithChildren) {
    return (
        <NextThemeProvider
            forcedTheme="light"
            disableTransitionOnChange
            attribute="class"
            value={{ light: "light-mode" }}
        >
            {children}
        </NextThemeProvider>
    );
}
