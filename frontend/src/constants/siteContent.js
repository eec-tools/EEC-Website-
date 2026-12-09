// Shared site content (December 2026 website brief). Wording is the approved brief copy, so keep it
// verbatim. The homepage, For Buyers, Services, Industry Expertise and Contact pages all read from here,
// so a change made once shows everywhere.
//
// Not shown anywhere on the site by design: service prices and commission percentages.

// ---------- Enquiry form options (Contact page) ----------
// `slug` is the value used in /contact?service=<slug> and /contact?industry=<slug> links.
export const SERVICE_OPTIONS = [
  { slug: "initial-sourcing-discussion", label: "Initial sourcing discussion" },
  { slug: "trade-intelligence-advisory", label: "Trade Intelligence & Advisory" },
  { slug: "supplier-search", label: "Supplier Search" },
  { slug: "supplier-evaluation", label: "Supplier Evaluation" },
  { slug: "commercial-support", label: "Commercial Support" },
  { slug: "order-support", label: "Order Support" },
  { slug: "ongoing-sourcing-support", label: "Ongoing Sourcing Support" },
  { slug: "other", label: "Other" },
];

export const INDUSTRY_OPTIONS = [
  { slug: "food-ingredients", label: "Food & Ingredients" },
  { slug: "fresh-frozen-produce", label: "Fresh & Frozen Produce" },
  { slug: "home-textiles", label: "Home Textiles" },
  { slug: "apparel-textiles", label: "Apparel & Textiles" },
  { slug: "other-consumer-products", label: "Other Consumer Products" },
  { slug: "other", label: "Other" },
];

export const CONTACT_METHOD_OPTIONS = ["Email", "Telephone", "WhatsApp"];

export const contactHref = ({ service, industry } = {}) => {
  const q = new URLSearchParams();
  if (service) q.set("service", service);
  if (industry) q.set("industry", industry);
  const qs = q.toString();
  return qs ? `/contact?${qs}` : "/contact";
};

// ---------- Six-stage sourcing journey ----------
// `icon` is a lucide-react icon name resolved in components/SourcingJourney.jsx.
export const JOURNEY = {
  heading: "Your sourcing journey. Our expertise.",
  subheading: "Expert support at every stage of your sourcing journey, wherever you need us.",
  stages: [
    {
      step: "01",
      name: "Discover",
      title: "Understand your requirements",
      body: "Understand your sourcing objectives, challenges and commercial priorities.",
      href: "/contact",
      icon: "MessagesSquare",
    },
    {
      step: "02",
      name: "Explore",
      title: "Gain trusted trade intelligence",
      body: "Explore market capabilities, indicative pricing and sourcing feasibility.",
      href: "/services#explore",
      icon: "TrendingUp",
    },
    {
      step: "03",
      name: "Evaluate",
      title: "Find and assess suppliers",
      body: "Identify suitable manufacturers and evaluate their credentials, capabilities and compliance.",
      href: "/services#evaluate",
      icon: "ClipboardCheck",
    },
    {
      step: "04",
      name: "Engage",
      title: "Move towards a commercial agreement",
      body: "Support supplier engagement, quotation comparison and commercial discussions.",
      href: "/services#engage",
      icon: "Handshake",
    },
    {
      step: "05",
      name: "Execute",
      title: "Support your orders",
      body: "Assist with supplier coordination, order monitoring and agreed execution requirements.",
      href: "/services#execute",
      icon: "PackageCheck",
    },
    {
      step: "06",
      name: "Grow",
      title: "Strengthen your sourcing capabilities",
      body: "Develop supplier relationships, explore new categories and receive ongoing local sourcing support.",
      href: "/services#grow",
      icon: "Network",
    },
  ],
  closing: {
    heading: "Engage us at any stage.",
    body: "Whether you need an independent assessment or ongoing sourcing support, our services are tailored to your business requirements.",
    cta: { label: "Discuss your sourcing requirements", href: "/contact" },
  },
};

// ---------- Flexible engagement models ----------
export const ENGAGEMENT = {
  heading: "Flexible engagement models",
  subheading: "Different sourcing requirements call for different levels of support.",
  models: [
    {
      title: "Project-Based Advisory",
      body: "Defined research, evaluation and sourcing assignments with agreed professional fees.",
      icon: "Briefcase",
    },
    {
      title: "Transaction-Based Support",
      body: "Commercial and order-related support under an agreed transaction-based arrangement.",
      icon: "Repeat",
    },
    {
      title: "Ongoing Sourcing Partnership",
      body: "Dedicated sourcing and procurement support through a monthly retainer.",
      icon: "Users",
    },
  ],
  note: "All commercial arrangements, including applicable fees and commissions, are agreed in advance, with transparency and confidentiality at the centre of our approach.",
};

// ---------- Homepage service cards ----------
export const HOME_SERVICES = {
  heading: "Our services",
  subheading: "Focused sourcing and advisory services, matched to where you are in your journey.",
  items: [
    {
      title: "Trade Intelligence & Advisory",
      body: "Understand market opportunities, indicative pricing and sourcing feasibility.",
      href: "/services#explore",
      icon: "TrendingUp",
    },
    {
      title: "Supplier Search",
      body: "Identify manufacturers aligned with your procurement requirements.",
      href: "/services#supplier-search",
      icon: "Search",
    },
    {
      title: "Supplier Evaluation",
      body: "Assess supplier credentials, capabilities, compliance and commercial risks.",
      href: "/services#supplier-evaluation",
      icon: "ClipboardCheck",
    },
    {
      title: "Commercial & Order Support",
      body: "Receive support with supplier engagement, quotations, samples and order coordination.",
      href: "/services#engage",
      icon: "Handshake",
    },
    {
      title: "Ongoing Sourcing Support",
      body: "Extend your procurement capabilities through dedicated local sourcing support.",
      href: "/services#grow",
      icon: "Network",
    },
  ],
  cta: { label: "Explore all services", href: "/services" },
};

// ---------- Why buyers trust EEC ----------
export const WHY = {
  heading: "Why buyers trust EEC",
  points: [
    { title: "Experience", body: "Over two decades of international sourcing experience.", icon: "Award" },
    { title: "Local Expertise", body: "On-ground presence and knowledge of India's manufacturing and export landscape.", icon: "MapPin" },
    { title: "Trusted Trade Intelligence", body: "Relevant market information to support informed procurement decisions.", icon: "TrendingUp" },
    { title: "Supplier Evaluation", body: "Structured assessment of supplier credentials, capabilities and compliance.", icon: "ClipboardCheck" },
    { title: "Confidentiality", body: "Protection of buyers' proprietary and commercially sensitive information.", icon: "Lock" },
    { title: "Commercial Integrity", body: "Transparent commercial arrangements and professional accountability.", icon: "Scale" },
  ],
};

// ---------- Industry expertise ----------
// The six industry photographs are the ones already on the homepage (public/images/home).
// Brief note: the brief says "six" but names five, so the sixth, Seafood, is the existing homepage
// category retained with its photograph. Its enquiry button preselects "Other".
export const INDUSTRIES = {
  heading: "Our industry expertise",
  pageHeading: "Our industry expertise.",
  intro:
    "EEC supports international buyers across a range of industries, combining local manufacturing knowledge with category-specific sourcing and supplier evaluation expertise.",
  note: "Our sourcing capabilities are not limited to these categories. We evaluate additional product requirements on a project basis.",
  cta: { label: "Explore our industry expertise", href: "/categories" },
  items: [
    {
      slug: "food-ingredients",
      name: "Food & Ingredients",
      body: "Rice, edible oils, nuts, food ingredients and packaged foods.",
      image: "/images/home/food-ingredients.jpg",
      alt: "Open sacks of grains, pulses and nuts at a market",
      icon: "Wheat",
      industry: "food-ingredients",
    },
    {
      slug: "fresh-frozen-produce",
      name: "Fresh & Frozen Produce",
      body: "Fruits, vegetables and processed agricultural products.",
      image: "/images/home/fresh-produce-mangoes.jpg",
      alt: "Freshly picked mangoes with leaves in a basket",
      icon: "Apple",
      industry: "fresh-frozen-produce",
    },
    {
      slug: "home-textiles",
      name: "Home Textiles",
      body: "Bath textiles, bedding, kitchen and table linen, rugs and soft furnishings.",
      image: "/images/home/home-textiles-linen.jpg",
      alt: "Stack of folded white bed linen",
      icon: "BedDouble",
      industry: "home-textiles",
    },
    {
      slug: "apparel-textiles",
      name: "Apparel & Textiles",
      body: "Garments, textile products and manufacturing capabilities.",
      image: "/images/home/apparel-textiles.jpg",
      alt: "Machinist at a sewing line inside a garment factory",
      icon: "Shirt",
      industry: "apparel-textiles",
    },
    {
      slug: "seafood",
      name: "Seafood",
      body: "Sourcing requirements across shrimp, fish and frozen seafood.",
      image: "/images/home/seafood.jpg",
      alt: "Shrimp, fish and shellfish laid out on crushed ice",
      icon: "Fish",
      industry: "other",
    },
    {
      slug: "other-consumer-products",
      name: "Other Consumer Products",
      body: "Category-specific sourcing based on buyer requirements.",
      image: "/images/home/consumer-products.jpg",
      alt: "Warehouse aisle of shrink-wrapped pallets of packaged goods",
      icon: "Package",
      industry: "other-consumer-products",
    },
  ],
};

// (Category pages that existed before the restructure redirect to their nearest remaining page: see next.config.js.)

// ---------- Insights ----------
export const INSIGHTS = {
  heading: "Trusted trade intelligence",
  description: "Stay informed about developments shaping international trade, manufacturing, supplier selection and procurement.",
  cta: { label: "Explore our latest insights", href: "/insights" },
  pageHeading: "Trusted trade intelligence.",
  pageIntro:
    "Practical insights into international trade, manufacturing, supplier selection and procurement to help global buyers make informed sourcing decisions.",
  categories: [
    "India's manufacturing and export landscape.",
    "Global sourcing trends and opportunities.",
    "Supplier evaluation and procurement best practices.",
    "Regulatory and compliance developments.",
    "Industry innovations and emerging opportunities.",
  ],
};

// ---------- FAQs (management approval required before publishing) ----------
export const HOME_FAQ = [
  {
    q: "Why should I pay EEC when I can find suppliers myself?",
    a: [
      "Finding suppliers is relatively easy. Finding suitable, reliable and commercially competitive suppliers requires expertise.",
      "EEC brings over 20 years of sourcing experience, local market knowledge and trusted trade intelligence to help buyers save time, reduce risks and make informed procurement decisions.",
    ],
  },
  {
    q: "How does EEC evaluate supplier reliability?",
    a: [
      "EEC evaluates suppliers based on the buyer's requirements, including business credentials, manufacturing capabilities, relevant certifications and export experience.",
      "We distinguish verified information from supplier declarations and matters requiring further investigation.",
    ],
  },
  {
    q: "How does EEC protect my commercial interests and confidential information?",
    a: [
      "EEC prioritises confidentiality and the protection of buyers' commercially sensitive information. Relevant commercial arrangements, commissions and potential conflicts of interest are disclosed as part of the agreed engagement.",
    ],
  },
  {
    q: "How does EEC charge for its services?",
    a: [
      "EEC offers project-based advisory, transaction-based support and ongoing sourcing partnerships.",
      "The scope, deliverables, professional fees and applicable commercial arrangements are agreed before work begins.",
    ],
  },
  {
    q: "What happens if EEC cannot find a suitable supplier or meet my target price?",
    a: [
      "EEC provides its findings, explains the challenges identified and recommends alternatives or next steps where possible.",
      "Our objective is to help buyers make informed decisions, rather than pursue a transaction at any cost.",
    ],
  },
];
