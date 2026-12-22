import { defineConfig } from 'wxt';

// Google Flights runs on country domains too, so list the common ones.
// Add your own domain here if the scanner reports "no access" for a tab.
const FLIGHTS_HOSTS = [
  'com', 'co.in', 'co.uk', 'ca', 'com.au', 'de', 'fr', 'es', 'it', 'co.jp', 'com.sg', 'ae',
].map((tld) => `https://www.google.${tld}/travel/flights*`);

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Fare Scan',
    description: 'Scan every Google Flights tab in your window and compare fares side by side.',
    permissions: ['tabs', 'scripting', 'storage'],
    host_permissions: FLIGHTS_HOSTS,
    action: { default_title: 'Scan Google Flights tabs' },
  },
});
