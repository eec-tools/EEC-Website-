// Pages that no longer exist, mapped to the nearest remaining page.
// The category slugs changed with the Industry Expertise restructure (see src/constants/siteContent.js).
const LEGACY_CATEGORY_REDIRECTS = {
  "food-commodities": "food-ingredients",
  "processed-packaged-foods": "food-ingredients",
  "fresh-agricultural": "fresh-frozen-produce",
  "healthcare-hospital": "other-consumer-products",
  "home-textile-hospitality": "home-textiles",
  "eco-friendly-sustainable": "other-consumer-products",
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // The privacy policy moved from /privacy to /privacy-policy; keep old links working.
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
      // EEC no longer offers services to suppliers: the For Suppliers page and the Export Readiness
      // application are retired. Supplier onboarding and the supplier portal (/supplier, /supplier/apply,
      // /register?role=supplier) stay reachable by direct link for operational use.
      { source: "/for-suppliers", destination: "/", permanent: true },
      { source: "/export-readiness-application", destination: "/services", permanent: true },
      ...Object.entries(LEGACY_CATEGORY_REDIRECTS).map(([from, to]) => ({
        source: `/categories/${from}`,
        destination: `/categories/${to}`,
        permanent: true,
      })),
    ];
  },
  turbopack: {
    root: __dirname,
  },
};

module.exports = nextConfig;
