"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LinkedinIcon, InstagramIcon, FacebookIcon, Mail, Phone, MapPin, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { COMPANY } from "@/constants/company";

// Main navigation (December 2026 brief). There is no "For Suppliers" entry: EEC no longer offers
// services to suppliers. Buyer Login sits beside the menu.
const NAV = [
  { to: "/", label: "Home" },
  { to: "/for-buyers", label: "For Buyers" },
  { to: "/services", label: "Services" },
  { to: "/categories", label: "Industry Expertise" },
  { to: "/insights", label: "Insights" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
];

const FOOTER_QUICK_LINKS = NAV;

const FOOTER_LEGAL_NAV = [
  { to: "/login", label: "Buyer Login" },
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms & Conditions" },
  { to: "/data-deletion", label: "Data Deletion" },
];

const SOCIALS = [
  { label: "LinkedIn", href: COMPANY.socialLinks[0], Icon: LinkedinIcon },
  { label: "Instagram", href: COMPANY.socialLinks[1], Icon: InstagramIcon },
  { label: "Facebook", href: COMPANY.socialLinks[2], Icon: FacebookIcon },
];

const slug = (label) => label.toLowerCase().replace(/\s+/g, "-");

function Logo() {
  return (
    <Link href="/" className="inline-flex items-center group" data-testid="brand-link">
      <picture>
        <source srcSet="/images/EEC-logo-WBG.webp" type="image/webp" />
        <img
          src="/images/EEC-logo-WBG.png"
          alt="Elan Exports Consultancy, Singapore Headquartered sourcing consultancy"
          width="1254"
          height="1254"
          className="h-16 md:h-24 lg:h-32 w-auto select-none transition-transform duration-300 group-hover:scale-[1.03]"
          data-testid="brand-logo"
          draggable="false"
        />
      </picture>
      <span className="sr-only">Elan Exports Consultancy</span>
    </Link>
  );
}

function FooterHeading({ children }) {
  return (
    <div className="mb-5">
      <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F3F5EF] font-sans">{children}</h2>
      <div className="mt-2 h-px w-8 bg-[#C8A04A]" aria-hidden="true" />
    </div>
  );
}

export default function NextLayout({ children }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  // The Social Studio is an internal tool with its own frame: no site header, footer or WhatsApp button.
  const bare = pathname === "/studio" || pathname.startsWith("/studio/");

  if (bare) return <>{children}</>;

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
  const portalHref = user?.role === "admin" ? "/admin" : user?.role === "supplier" ? "/supplier" : "/buyer";
  const portalLabel = user?.role === "admin" ? "Admin console" : user?.role === "supplier" ? "Supplier portal" : "Buyer portal";

  return (
    <div className="min-h-screen flex flex-col bg-eec">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#102C2B] focus:px-4 focus:py-3 focus:text-[#F3F5EF]">
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b hairline bg-[#F3F5EF]/[0.985] backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 md:h-28 lg:h-32 flex items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Main" className="hidden md:flex items-center gap-4 lg:gap-7">
            {NAV.map((n) => (
              <Link
                key={n.to}
                href={n.to}
                aria-current={isActive(n.to) ? "page" : undefined}
                data-testid={`nav-${slug(n.label)}`}
                className={`text-sm tracking-wide pb-1 border-b-2 whitespace-nowrap transition-colors ${
                  isActive(n.to)
                    ? "text-[#102C2B] font-semibold border-[#087F68]"
                    : "text-[#3D524F] border-transparent hover:text-[#102C2B]"
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {user && user.user_id ? (
              <>
                <Link href={portalHref} className="text-sm text-[#3D524F] hover:text-[#102C2B] tracking-wide" data-testid="nav-portal">
                  {portalLabel}
                </Link>
                <button
                  onClick={async () => { await logout(); router.push("/"); }}
                  className="text-sm text-[#5A6B68] hover:text-[#102C2B] tracking-wide"
                  data-testid="nav-logout"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className="eec-btn-secondary text-xs h-10 px-4 py-0 whitespace-nowrap" data-testid="nav-login">
                <LogIn size={14} aria-hidden="true" /> Buyer Login
              </Link>
            )}
          </div>

          <button
            className="md:hidden text-[#102C2B] p-2.5 -m-2.5"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            data-testid="mobile-menu-toggle"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <div id="mobile-menu" className="md:hidden border-t hairline bg-[#F3F5EF]">
            <nav aria-label="Mobile" className="px-5 py-4 flex flex-col gap-1">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  href={n.to}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(n.to) ? "page" : undefined}
                  className={`text-base py-3 pl-3 border-l-2 ${
                    isActive(n.to) ? "text-[#102C2B] font-semibold border-[#087F68]" : "text-[#102C2B] border-transparent"
                  }`}
                  data-testid={`mobile-nav-${slug(n.label)}`}
                >
                  {n.label}
                </Link>
              ))}
              <div className="mt-3 border-t hairline pt-4 flex flex-col gap-3">
                {user && user.user_id ? (
                  <>
                    <Link href={portalHref} className="text-[#102C2B] py-2" onClick={() => setOpen(false)}>{portalLabel}</Link>
                    <button onClick={async () => { await logout(); setOpen(false); router.push("/"); }} className="text-left text-[#3D524F] py-2">
                      Logout
                    </button>
                  </>
                ) : (
                  <Link href="/login" className="eec-btn-secondary" onClick={() => setOpen(false)}>Buyer Login</Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="main" className="flex-1">{children}</main>

      <footer className="on-dark bg-[#102C2B] text-[#F3F5EF]" aria-label="Site footer">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-8">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.4fr]">
            <div className="flex flex-col gap-6 min-w-0">
              <Link href="/" aria-label="Elan Exports Consultancy home" data-testid="footer-brand-link" className="inline-block w-fit">
                <span className="block bg-white p-1">
                  <picture>
                    <source srcSet="/eec-logo-wbg.webp" type="image/webp" />
                    <img
                      src="/eec-logo-wbg.png"
                      alt="Elan Exports Consultancy, Singapore Headquartered Sourcing Consultancy"
                      className="w-40 lg:w-44 h-auto select-none"
                      width="240"
                      height="240"
                      loading="lazy"
                      decoding="async"
                      data-testid="footer-logo"
                      draggable="false"
                    />
                  </picture>
                </span>
              </Link>
              <p className="max-w-md text-sm leading-relaxed text-[#F3F5EF]/90">
                EEC is a Singapore-headquartered, fee-based sourcing and advisory partner supporting global buyers with trusted trade intelligence and access to vetted suppliers.
              </p>
              <div className="flex items-center gap-3" aria-label="Social media">
                {SOCIALS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F3F5EF]/40 text-[#F3F5EF] transition-colors hover:border-[#A5D65C] hover:text-[#A5D65C]"
                  >
                    <Icon size={16} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            <nav aria-label="Quick links" className="min-w-0">
              <FooterHeading>Quick links</FooterHeading>
              <ul className="space-y-3">
                {FOOTER_QUICK_LINKS.map((l) => (
                  <li key={l.to}>
                    <Link href={l.to} className="text-sm text-[#F3F5EF]/90 transition-colors hover:text-[#A5D65C] hover:underline underline-offset-4">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="min-w-0">
              <FooterHeading>Contact details</FooterHeading>
              <address className="not-italic space-y-4 text-sm leading-relaxed text-[#F3F5EF]/90">
                <a href={`mailto:${COMPANY.contactEmail}`} className="flex items-start gap-3 hover:text-[#A5D65C] hover:underline underline-offset-4" data-testid="footer-email">
                  <Mail size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {COMPANY.contactEmail}
                </a>
                <a href={COMPANY.phoneHref} className="flex items-start gap-3 hover:text-[#A5D65C] hover:underline underline-offset-4" data-testid="footer-phone">
                  <Phone size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {COMPANY.phone}
                </a>
                <p className="flex items-start gap-3">
                  <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> {COMPANY.addressFull}
                </p>
                <p className="pl-7 text-[#F3F5EF]/80">{COMPANY.registrationNumberLabel}: {COMPANY.registrationNumber}</p>
              </address>
            </div>
          </div>

          <div className="mt-14 border-t border-[#F3F5EF]/20 pt-6">
            <nav aria-label="Footer" className="mb-5 flex flex-wrap justify-center gap-x-7 gap-y-2" data-testid="footer-legal-nav">
              {FOOTER_LEGAL_NAV.map((l) => (
                <Link key={l.to} href={l.to} className="text-xs text-[#F3F5EF]/90 hover:text-[#A5D65C] hover:underline underline-offset-4">
                  {l.label}
                </Link>
              ))}
            </nav>
            <p className="text-center text-xs text-[#F3F5EF]/80" data-testid="footer-legal-name">
              © {new Date().getFullYear()} {COMPANY.legalName} ({COMPANY.registrationNumberLabel} {COMPANY.registrationNumber}). All rights reserved.
            </p>
          </div>
        </div>
      </footer>
      <a href="https://wa.me/6586784216" target="_blank" rel="noopener noreferrer" style={{ right: "calc(1.5rem + var(--eec-sbw, 0px))" }} className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] shadow-lg hover:scale-110 transition-transform duration-200" aria-label="Chat on WhatsApp">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-7 h-7">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.611.611l4.458-1.495A11.96 11.96 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.37 0-4.567-.7-6.415-1.9l-.448-.29-2.65.888.888-2.65-.29-.448A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
        </svg>
      </a>
    </div>
  );
}
