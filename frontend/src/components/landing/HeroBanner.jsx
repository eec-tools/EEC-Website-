import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WORLD_DOTS_PATH } from "@/constants/worldDots";

// Opening banner, the first thing on the homepage (no intro screen in front of it).
// Colours follow the brief: Deep Ink background, Soft Mist first headline, Fresh Lime second headline,
// Emerald Teal map dots, subtle Muted Gold connection lines.
//
// The world map animation is the one from the old intro screen. The scrim keeps the copy readable
// by dimming the map behind the text (heavier on the text side, clear around India).

// Map coordinates match worldDots.js: viewBox "-0.5 -0.5 144 56", 2.5 degrees per unit.
const project = ([lon, lat]) => [(lon + 180) / 2.5 - 0.5, (82.5 - lat) / 2.5 - 0.5];
const INDIA = project([78, 21.5]);

// Where EEC's buyers and partners are. Listed roughly west to east so the arcs fan out nicely.
const DESTINATIONS = [
  { name: "New York", lonLat: [-74, 40.7] },
  { name: "Los Angeles", lonLat: [-118.2, 34] },
  { name: "São Paulo", lonLat: [-46.6, -23.5] },
  { name: "London", lonLat: [-0.1, 51.5], label: { dx: -1.2, dy: -1.3, anchor: "end" } },
  { name: "Germany", lonLat: [10, 51], label: { dx: 1.2, dy: -1.3, anchor: "start" } },
  { name: "Johannesburg", lonLat: [28, -26] },
  { name: "Dubai", lonLat: [55.3, 25.2] },
  { name: "Singapore", lonLat: [103.8, 1.35], label: { dx: 0, dy: 2.5, anchor: "middle" } },
  { name: "Tokyo", lonLat: [139.7, 35.7] },
  { name: "Sydney", lonLat: [151.2, -33.9] },
].map((d, i) => {
  const [x, y] = project(d.lonLat);
  const [x0, y0] = INDIA;
  const dist = Math.hypot(x - x0, y - y0);
  // control point: midway, lifted upward so each route arcs over the map
  const cx = (x + x0) / 2;
  const cy = (y + y0) / 2 - Math.min(26, dist * 0.42);
  return { ...d, x, y, path: `M${x0} ${y0}Q${cx} ${cy} ${x} ${y}`, delay: 0.9 + i * 0.35 };
});

const TEAL = "#087F68";
const GOLD = "#C8A04A";
const LIME = "#A5D65C";
const MIST = "#F3F5EF";

export default function HeroBanner() {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-[#102C2B] text-[#F3F5EF]" aria-labelledby="hero-heading" data-testid="hero-section">
      {/* decorative: India spreading to the world */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          viewBox="-0.5 -0.5 144 56"
          className="absolute left-[-115vw] top-[50%] w-[230%] -translate-y-1/2 sm:left-1/2 sm:w-[112%] sm:max-w-[1600px] sm:-translate-x-1/2"
        >
          <defs>
            <path id="eec-world-dots" d={WORLD_DOTS_PATH} fill="none" strokeLinecap="round" strokeWidth="0.46" />
            <mask id="eec-world-wave" maskUnits="userSpaceOnUse" x="-0.5" y="-0.5" width="144" height="56">
              <circle className="eec-m-wave" cx={INDIA[0]} cy={INDIA[1]} r="95" fill="#fff" style={{ "--d": "0.6s" }} />
            </mask>
          </defs>

          {/* quiet base map, then a brighter teal copy revealed by the wave spreading out from India */}
          <use href="#eec-world-dots" stroke={TEAL} opacity="0.38" className="eec-m-fade" style={{ "--d": "0.1s" }} />
          <use href="#eec-world-dots" stroke={TEAL} opacity="0.95" mask="url(#eec-world-wave)" />

          {/* routes from India */}
          {DESTINATIONS.map(({ name, x, y, path, delay, label }) => (
            <g key={name}>
              <path
                className="eec-m-arc"
                pathLength="1"
                d={path}
                fill="none"
                stroke={GOLD}
                strokeOpacity="0.7"
                strokeWidth="0.2"
                strokeLinecap="round"
                style={{ "--d": `${delay}s` }}
              />
              <circle className="eec-m-dot" cx={x} cy={y} r="0.62" fill={GOLD} style={{ "--d": `${delay + 1.2}s` }} />
              <circle className="eec-m-pulse" cx={x} cy={y} r="0.62" fill="none" stroke={GOLD} strokeWidth="0.15" style={{ "--d": `${delay + 1.3}s` }} />
              <circle className="eec-m-fade" r="0.34" fill={MIST} style={{ "--d": `${delay + 0.5}s` }}>
                <animateMotion dur="3.4s" begin={`${delay + 0.5}s`} repeatCount="indefinite" path={path} />
              </circle>
              <text
                className="eec-hero-label eec-hero-label-city eec-m-fade"
                x={x + (label?.dx ?? 0)}
                y={y + (label?.dy ?? 2.3)}
                textAnchor={label?.anchor ?? "middle"}
                fill={MIST}
                fontSize="1.3"
                letterSpacing="0.14"
                style={{ "--d": `${delay + 1.3}s`, opacity: 0.6 }}
              >
                {name.toUpperCase()}
              </text>
            </g>
          ))}

          {/* the origin */}
          <circle className="eec-m-pulse" cx={INDIA[0]} cy={INDIA[1]} r="0.9" fill="none" stroke={LIME} strokeWidth="0.2" style={{ "--d": "0.5s" }} />
          <circle className="eec-m-pulse" cx={INDIA[0]} cy={INDIA[1]} r="0.9" fill="none" stroke={LIME} strokeWidth="0.2" style={{ "--d": "1.9s" }} />
          <circle className="eec-m-dot" cx={INDIA[0]} cy={INDIA[1]} r="0.95" fill={LIME} style={{ "--d": "0.4s" }} />
          <text
            className="eec-hero-label eec-hero-label-city eec-m-fade"
            x={INDIA[0]}
            y={INDIA[1] - 2}
            textAnchor="middle"
            fill={LIME}
            fontSize="1.8"
            fontWeight="600"
            letterSpacing="0.3"
            style={{ "--d": "0.7s" }}
          >
            INDIA
          </text>
        </svg>
      </div>
      <div aria-hidden="true" className="eec-hero-scrim pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-10 lg:py-32">
        <div className="max-w-2xl">
          <div className="eec-m-rise flex items-center gap-4" style={{ "--d": "0.05s" }}>
            <span aria-hidden="true" className="block h-px w-12 bg-[#C8A04A]" />
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#F3F5EF]">Elan Exports Consultancy</p>
          </div>

          <p className="eec-m-rise mt-8 text-xs font-semibold uppercase tracking-[0.24em] text-[#A5D65C]" style={{ "--d": "0.15s" }}>
            Sourcing &amp; Advisory Services
          </p>

          <h1 id="hero-heading" className="mt-5 font-display text-[40px] leading-[1.08] sm:text-6xl lg:text-[64px] tracking-tight">
            <span className="eec-m-rise block text-[#F3F5EF]" style={{ "--d": "0.25s" }}>Trusted trade intelligence.</span>
            <span className="eec-m-rise block italic font-normal text-[#A5D65C]" style={{ "--d": "0.4s" }}>Informed sourcing decisions.</span>
          </h1>

          <p className="eec-m-rise mt-6 max-w-xl text-base leading-relaxed text-[#F3F5EF] sm:text-lg" style={{ "--d": "0.55s" }}>
            A boutique, fee-based sourcing and advisory partner providing trusted trade intelligence and access to vetted suppliers for global buyers.
          </p>

          <p className="eec-m-rise mt-5 text-sm font-medium tracking-wide text-[#C8A04A]" style={{ "--d": "0.65s" }}>
            Experience. Confidentiality. Integrity.
          </p>

          <div className="eec-m-rise mt-10 flex flex-col gap-3 sm:flex-row" style={{ "--d": "0.75s" }}>
            <Link href="/services" className="eec-btn-primary group" data-testid="hero-cta-services">
              Explore Our Services
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="eec-btn-secondary-dark" data-testid="hero-cta-contact">
              Discuss Your Sourcing Requirements
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
