// Services page content (December 2026 brief, PAGE 3). One entry per section, in page order.
// `anchor` is the id each homepage / For Buyers journey card and service card links to.
// Every `cta` goes to /contact with the matching service preselected (see contactHref).
// `retained` points at an existing service that stays on offer (see constants/services.js BUYER_OFFERS).
import { contactHref } from "@/constants/siteContent";

export const SERVICES_PAGE = {
  heading: "Professional sourcing and advisory services.",
  intro: [
    "EEC provides flexible sourcing and advisory services based on your specific procurement requirements.",
    "Engage us for an individual assignment, transaction-related support or an ongoing sourcing partnership.",
  ],
};

export const SERVICE_STAGES = [
  {
    anchor: "discover",
    step: "01",
    stage: "Discover",
    service: "Initial sourcing discussion",
    provide: [
      "Understand your sourcing requirements.",
      "Identify your specific procurement challenges.",
      "Determine the appropriate next steps.",
    ],
    model: "Complimentary initial discussion.",
    cta: { label: "Discuss your sourcing requirements", href: contactHref({ service: "initial-sourcing-discussion" }) },
  },
  {
    anchor: "explore",
    step: "02",
    stage: "Explore",
    service: "Trade Intelligence & Advisory",
    provide: [
      "Market and industry research.",
      "Product availability and manufacturing capabilities.",
      "Key manufacturing regions and industry clusters.",
      "Indicative pricing.",
      "Sourcing feasibility.",
      "Alternative sourcing opportunities.",
      "Relevant commercial and compliance considerations.",
    ],
    deliverable: "Agreed trade intelligence or sourcing feasibility report.",
    retained: "feasibility-snapshot",
    cta: { label: "Discuss your trade intelligence requirements", href: contactHref({ service: "trade-intelligence-advisory" }) },
  },
  {
    anchor: "evaluate",
    step: "03",
    stage: "Evaluate",
    subsections: [
      {
        anchor: "supplier-search",
        letter: "A",
        service: "Supplier Search",
        provide: [
          "Identification of relevant manufacturers.",
          "Screening against buyer requirements.",
          "Preliminary manufacturing capability assessment.",
          "Supplier shortlisting.",
          "Identification of outstanding information.",
        ],
        deliverable: "Supplier shortlist based on the agreed requirements.",
        cta: { label: "Share your product requirements", href: contactHref({ service: "supplier-search" }) },
      },
      {
        anchor: "supplier-evaluation",
        letter: "B",
        service: "Supplier Evaluation",
        provide: [
          "Legal business identity and registration checks.",
          "Manufacturer or trading company status assessment.",
          "Documentation and certification verification.",
          "Manufacturing capability assessment.",
          "Commercial and operational risk identification.",
          "Coordination of independent inspections or factory visits where required.",
        ],
        deliverable: "Supplier assessment report based on the agreed scope.",
        retained: "background-check",
        cta: { label: "Discuss your supplier evaluation requirements", href: contactHref({ service: "supplier-evaluation" }) },
      },
    ],
  },
  {
    anchor: "engage",
    step: "04",
    stage: "Engage",
    service: "Commercial Support",
    provide: [
      "Request for quotations.",
      "Quotation comparison.",
      "Sample coordination.",
      "Commercial discussions.",
      "Support with supplier selection.",
    ],
    deliverable: "Agreed commercial findings, comparisons and recommendations.",
    cta: { label: "Discuss your commercial requirements", href: contactHref({ service: "commercial-support" }) },
  },
  {
    anchor: "execute",
    step: "05",
    stage: "Execute",
    service: "Order Support",
    provide: [
      "Supplier communication.",
      "Production and order follow-ups.",
      "Coordination of inspections where required.",
      "Order progress reporting.",
      "Support with agreed execution requirements.",
    ],
    deliverable: "Order updates and coordination reports within the agreed scope.",
    cta: { label: "Discuss your order support requirements", href: contactHref({ service: "order-support" }) },
  },
  {
    anchor: "grow",
    step: "06",
    stage: "Grow",
    service: "Ongoing Sourcing Support",
    provide: [
      "Dedicated local sourcing support.",
      "Supplier development.",
      "Additional product category exploration.",
      "Management of sourcing enquiries and RFQs.",
      "Supplier performance monitoring.",
      "Regular reporting to procurement teams.",
    ],
    deliverable: "Ongoing procurement support and reporting as agreed with the buyer.",
    cta: { label: "Discuss your ongoing sourcing requirements", href: contactHref({ service: "ongoing-sourcing-support" }) },
  },
];
