import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    modules: ["@wxt-dev/module-react", "@wxt-dev/auto-icons"],
    autoIcons: {
        developmentIndicator: false,
        baseIconPath: "./assets/logo.png",
    },
    outDir: "dist",
    manifest: {
        name: "FareFly",
        description: "Compare flights and fares across a range of dates",
        permissions: ["activeTab"],
        browser_specific_settings: {
            gecko: {
                id: "farefly.@wxt.dev",
                data_collection_permissions: {
                    required: ["none"],
                },
            },
        },
    },
    vite: () => ({
        plugins: [tailwindcss()],
        build: {
            sourcemap: true,
        },
    }),
});
