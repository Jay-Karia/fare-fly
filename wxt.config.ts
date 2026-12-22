import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite'

const FLIGHTS_HOSTS = [
  'com', 'co.in', 'co.uk', 'ca', 'com.au', 'de', 'fr', 'es', 'it', 'co.jp', 'com.sg', 'ae',
].map((tld) => `https://www.google.${tld}/travel/flights*`);

export default defineConfig({
  modules: ["@wxt-dev/auto-icons", '@wxt-dev/module-react'],
  manifest: {
    name: 'Fare Fly',
    description: 'Compare flights and fares across a range of dates',
    permissions: ['tabs', 'scripting', 'storage'],
    host_permissions: FLIGHTS_HOSTS,
    action: { default_title: 'Scan Google Flights tabs' },
  },
  autoIcons: {
    baseIconPath: './public/logo.png',
    developmentIndicator: false
  },
  vite: () => ({
    plugins: [tailwindcss()],
  })
});
