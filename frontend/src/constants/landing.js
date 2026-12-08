// Copy and image slots for the homepage (landing page).
// Edit wording and swap photos here; the components in components/landing/ only lay it out.
//
// Not shown on the page by design: prices, and the internal "target buyer / paid service" notes.
// Paid services are reached through each section's CTA, never listed on the homepage.
//
// Images: drop files in frontend/public/images/home/ and change the `image` paths below.
// The current paths are existing site photos used as stand-ins.
// A category with `image: null` renders a neutral icon tile instead of a photo.
// Photos in images/home/ are free-licence Pexels stock (no attribution required); replace with EEC's own when available.

export const LANDING_HERO = {
  eyebrow: "Elan Exports Consultancy",
  title: "Your sourcing partner in India.",
  tagline: "Local expertise. Informed procurement decisions. Reliable sourcing support.",
  body:
    "Whether you are exploring India as a sourcing destination, looking for new manufacturers, evaluating potential suppliers or expanding your existing procurement operations, EEC provides the local expertise and on-ground support to help you move forward with confidence.",
  cta: { label: "Discuss your sourcing requirements", href: "#connect" },
  // "Established in 2005" is deliberately not used: the legal entity was incorporated in January 2025
  // (see company.js). The 20+ years is the founder's experience, as the rest of the site states.
  footnote: "20+ years of founder experience | Supporting international buyers",
  image: "/images/hero-container-ship.jpg",
  imageAlt: "Shipping containers representing India-origin export supply chains",
};

export const LANDING_STAGES_INTRO = {
  overline: "How we support international buyers",
  heading: "Wherever you are in your sourcing journey.",
  body: "Most buyers come to us at one of four points. Find yours.",
};

// One entry per buyer need. `situation` is the "you may be here if" line, written for the buyer.
export const LANDING_STAGES = [
  {
    id: "explore",
    step: "01",
    nav: "Explore India",
    situation: "You are interested in India but not yet ready to issue an RFQ or name a manufacturer.",
    heading: "Explore India as a sourcing destination",
    lead: "Understand what India can offer your business.",
    intro: [
      "India offers a diverse manufacturing ecosystem, but identifying the right sourcing opportunities requires an understanding of its industries, regional capabilities, supply chains and commercial landscape.",
      "EEC helps international buyers evaluate India's potential in relation to their specific procurement objectives.",
    ],
    helpHeading: "How we can help",
    help: [
      "Product availability and manufacturing capabilities.",
      "Key manufacturing regions and industry clusters.",
      "Preliminary pricing and commercial feasibility.",
      "Alternative sourcing and supply chain diversification.",
      "Export readiness and compliance considerations.",
      "Potential sourcing challenges and opportunities.",
    ],
    close:
      "Whether you are considering India for the first time or exploring additional product categories, we help you identify where the opportunities lie and what it would take to pursue them.",
    cta: { label: "Explore sourcing opportunities in India", href: "/for-buyers#offer-feasibility-snapshot" },
    image: "/images/home/explore-india-bazaar.jpg",
    imageAlt: "Spices, dried fruit and grains on display at a wholesale market stall in New Delhi",
  },
  {
    id: "find",
    step: "02",
    nav: "Find suppliers",
    situation: "You know what you want to buy and need suppliers who can actually deliver it.",
    heading: "Find the right suppliers",
    lead: "Go beyond supplier directories and online searches.",
    intro: [
      "Finding a supplier is relatively easy. Finding one that meets your product specifications, quality expectations, commercial requirements and delivery commitments is considerably more challenging.",
      "EEC conducts targeted supplier searches based on your actual procurement requirements.",
    ],
    helpHeading: "How we can help",
    help: [
      "Identification of relevant manufacturers and exporters.",
      "Preliminary assessment of manufacturing capabilities.",
      "Supplier screening against buyer requirements.",
      "Request for quotations and commercial information.",
      "Coordination of product specifications and samples.",
      "Standardised comparison of shortlisted suppliers.",
    ],
    close:
      "Our objective is to help your procurement team focus on relevant, capable suppliers rather than spend valuable time evaluating unsuitable ones.",
    cta: { label: "Share your product requirements", href: "/buyer-service-request?service=custom-sourcing" },
    image: "/images/home/find-suppliers-samples.jpg",
    imageAlt: "Product samples and specification sheets laid out on a worktable for review",
  },
  {
    id: "evaluate",
    step: "03",
    nav: "Evaluate suppliers",
    situation: "You already have a supplier or a shortlist and want independent local support before you commit.",
    heading: "Evaluate suppliers before you commit",
    lead: "Make procurement decisions with greater confidence.",
    intro: [
      "A professional quotation, an impressive company presentation or a collection of certificates does not necessarily establish a supplier's capabilities or credibility.",
      "Understanding who you are dealing with is an essential part of managing procurement risk. EEC helps international buyers evaluate potential and existing suppliers through structured verification and assessment.",
    ],
    helpHeading: "How we can help",
    help: [
      "Legal business identity and registration checks.",
      "Manufacturer and trading company status assessment.",
      "Manufacturing capabilities and facility information.",
      "Certification and documentation verification.",
      "Commercial and operational risk identification.",
      "Coordination of factory visits and independent inspections where required.",
    ],
    close:
      "We help identify discrepancies, outstanding questions and areas requiring further investigation before you make a commercial commitment.",
    cta: { label: "Discuss your supplier evaluation requirements", href: "/for-buyers#offer-background-check" },
    image: "/images/home/evaluate-supplier-check.jpg",
    imageAlt: "Inspector checking cartons against a clipboard checklist in a storeroom",
  },
  {
    id: "desk",
    step: "04",
    nav: "Local sourcing support",
    situation: "You source regularly but do not have enough resource on the ground in India.",
    heading: "Your local sourcing desk in India",
    lead: "Extend your procurement capabilities without establishing your own sourcing office.",
    intro: [
      "Managing suppliers across different countries requires time, local market knowledge and consistent communication.",
      "EEC works alongside international procurement teams, providing an on-ground presence in India aligned with their business requirements.",
    ],
    helpHeading: "How we can help",
    help: [
      "Ongoing supplier identification and development.",
      "Management of sourcing enquiries and RFQs.",
      "Supplier communication and commercial coordination.",
      "Product development and sample coordination.",
      "Supplier performance monitoring and follow-ups.",
      "Coordination of inspections and production updates.",
      "Structured reporting to your procurement team.",
    ],
    close:
      "From individual sourcing projects to ongoing procurement support, EEC provides flexible engagement models based on your requirements. Your procurement team retains control of supplier selection and purchasing decisions while benefiting from dedicated local sourcing support.",
    cta: { label: "Explore local sourcing support", href: "/services" },
    image: "/images/home/sourcing-desk-team.jpg",
    imageAlt: "Procurement team reviewing sourcing updates together around a laptop",
  },
];

export const LANDING_WHY = {
  overline: "Why EEC",
  heading: "Your objectives. Our local expertise.",
  points: [
    { title: "Two decades of experience", body: "More than 20 years of founder experience in international sourcing and supplier engagement." },
    { title: "On-ground presence", body: "Local market knowledge and direct engagement with suppliers in India." },
    { title: "International perspective", body: "Experience supporting buyers across multiple international markets." },
    { title: "Buyer-focused approach", body: "Sourcing activities aligned with your product, quality and commercial objectives." },
    { title: "Structured sourcing process", body: "Documented assessments, supplier comparisons and transparent communication." },
    { title: "Flexible engagement", body: "Support for individual requirements, projects and ongoing procurement operations." },
  ],
};

export const LANDING_CATEGORIES = {
  overline: "Product and industry expertise",
  heading: "Where our sourcing experience sits.",
  note: "Our sourcing capabilities are not limited to these categories. We evaluate additional product requirements on a project basis.",
  items: [
    { name: "Food & Ingredients", body: "Rice, edible oils, nuts, food ingredients and packaged foods.", image: "/images/home/food-ingredients.jpg", alt: "Open sacks of grains, pulses and nuts at a market", icon: "Wheat" },
    { name: "Fresh & Frozen Produce", body: "Fruits, vegetables and processed agricultural products.", image: "/images/home/fresh-produce-mangoes.jpg", alt: "Freshly picked mangoes with leaves in a basket", icon: "Apple" },
    { name: "Home Textiles", body: "Bath textiles, bedding, kitchen and table linen, rugs and soft furnishings.", image: "/images/home/home-textiles-linen.jpg", alt: "Stack of folded white bed linen", icon: "BedDouble" },
    { name: "Apparel & Textiles", body: "Garments, textile products and manufacturing capabilities.", image: "/images/home/apparel-textiles.jpg", alt: "Machinist at a sewing line inside a garment factory", icon: "Shirt" },
    { name: "Seafood", body: "Sourcing requirements across shrimp, fish and frozen seafood.", image: "/images/home/seafood.jpg", alt: "Shrimp, fish and shellfish laid out on crushed ice", icon: "Fish" },
    { name: "Other Consumer Products", body: "Category-specific sourcing based on buyer requirements.", image: "/images/home/consumer-products.jpg", alt: "Warehouse aisle of shrink-wrapped pallets of packaged goods", icon: "Package" },
  ],
};

export const LANDING_INSIGHTS = {
  overline: "Insights & intelligence",
  heading: "Insights from the world of sourcing and procurement.",
  body: [
    "Stay informed about developments shaping international trade, manufacturing, supplier selection and procurement.",
    "Through our insights, industry analysis and practical sourcing perspectives, we share knowledge to help international buyers navigate an evolving global supply chain.",
  ],
  topics: [
    "India's manufacturing and export landscape.",
    "Global sourcing trends and opportunities.",
    "Supplier evaluation and procurement best practices.",
    "Regulatory and compliance developments.",
    "Industry innovations and emerging opportunities.",
  ],
  cta: { label: "Explore our latest insights" },
};

export const LANDING_PROCESS = {
  overline: "How we work",
  heading: "A clear process, from first conversation to ongoing support.",
  steps: [
    { n: "01", title: "Understand", body: "We begin by understanding your sourcing objectives, requirements and challenges." },
    { n: "02", title: "Define", body: "We identify the appropriate scope of work, deliverables, timelines and commercial terms." },
    { n: "03", title: "Execute", body: "Our team carries out the agreed sourcing, evaluation or procurement activities." },
    { n: "04", title: "Report", body: "We provide structured findings, updates and recommendations to support your decisions." },
    { n: "05", title: "Support", body: "We continue supporting your procurement requirements as your business needs evolve." },
  ],
};

export const LANDING_CONNECT = {
  overline: "Connect with EEC",
  heading: "What are you looking to source from India?",
  body: "Every sourcing requirement is different. Whether you are exploring a new market, looking for a specific product or seeking reliable local procurement support, we would be happy to understand your requirements.",
  reassurance: "You do not need a complete procurement brief to get in touch.",
  formHeading: "Tell us about your sourcing requirements",
  assistanceOptions: [
    "Exploring sourcing opportunities in India",
    "Finding new suppliers",
    "Evaluating an existing supplier",
    "Ongoing local sourcing support",
    "Other requirements",
  ],
  messagePlaceholder: "Product, sourcing challenge or procurement objectives...",
  supplierNote: { lead: "Are you a manufacturer or exporter?", label: "Explore supplier services", href: "/for-suppliers" },
};
