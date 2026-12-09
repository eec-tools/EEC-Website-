"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mail, Phone, MapPin, ArrowUpRight, Loader2, CheckCircle2, MessageCircle, ShieldAlert } from "lucide-react";
import { api, formatApiErrorDetail } from "@/lib/api";
import { COMPANY } from "@/constants/company";
import { SERVICE_OPTIONS, INDUSTRY_OPTIONS, CONTACT_METHOD_OPTIONS } from "@/constants/siteContent";
import {
  TextField,
  TextAreaField,
  SelectField,
  ConsentCheckbox,
  HoneypotField,
  focusFirstError,
} from "@/components/forms/FormControls";

const FIELD_ORDER = ["name", "company", "email", "country", "phone", "industry", "service", "message", "contact_method", "consent"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d][\d\s().-]{5,28}$/;

const serviceLabels = SERVICE_OPTIONS.map((o) => o.label);
const industryLabels = INDUSTRY_OPTIONS.map((o) => o.label);
const methodLabels = CONTACT_METHOD_OPTIONS;

// ?service=<slug> and ?industry=<slug> (from the Services, Industry Expertise and journey links)
// preselect the matching dropdown option. Unknown values are ignored.
const labelForSlug = (options, slug) => options.find((o) => o.slug === slug)?.label || "";

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Please enter your full name.";
  else if (f.name.trim().length > 120) e.name = "Name is too long.";
  if (!f.company.trim()) e.company = "Please enter your company name.";
  else if (f.company.trim().length > 160) e.company = "Company name is too long.";
  if (!f.email.trim()) e.email = "Please enter your business email.";
  else if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!f.country.trim()) e.country = "Please tell us your country.";
  if (f.phone.trim() && !PHONE_RE.test(f.phone.trim())) e.phone = "Please enter a valid number, for example +65 1234 5678.";
  if (!f.message.trim()) e.message = "Please describe your sourcing requirements.";
  else if (f.message.trim().length < 10) e.message = "Please write at least 10 characters.";
  else if (f.message.trim().length > 4000) e.message = "Please keep this under 4,000 characters.";
  if (!f.consent) e.consent = "Please confirm you have read the Privacy Policy.";
  return e;
}

function ContactItem({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F3F5EF] text-[#087F68]">
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087F68]">{label}</p>
        <div className="mt-1 break-words leading-relaxed text-[#102C2B]">{children}</div>
      </div>
    </div>
  );
}

// Reads ?service= / ?industry= and reports them. It is the only part of the page that needs the URL, so
// it sits in its own Suspense boundary and the form itself is still prerendered into the static HTML.
function PresetReader({ onPreset }) {
  const params = useSearchParams();
  const service = params.get("service");
  const industry = params.get("industry");
  useEffect(() => {
    onPreset({ service: labelForSlug(SERVICE_OPTIONS, service), industry: labelForSlug(INDUSTRY_OPTIONS, industry) });
  }, [service, industry, onPreset]);
  return null;
}

export default function Contact() {
  const [form, setForm] = useState({
    name: "", company: "", email: "", country: "", phone: "", industry: "", service: "",
    message: "", contact_method: "", consent: false, fax_number: "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const openedAt = useRef(Date.now());

  // Arriving from a service or industry link (or following another one while on this page) preselects the dropdown.
  const applyPreset = useCallback(({ service, industry }) => {
    setForm((f) => ({ ...f, service: service || f.service, industry: industry || f.industry }));
  }, []);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setSubmitError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found, FIELD_ORDER);
      return;
    }
    setSubmitting(true);
    try {
      // The enquiry is recorded through the leads API (the existing CRM record, which also emails
      // partners@eectrade.com). It stores one message field, so the structured answers are folded into it.
      const message = [
        form.service && `Service required: ${form.service}`,
        form.industry && `Product or industry: ${form.industry}`,
        `Country: ${form.country.trim()}`,
        form.contact_method && `Preferred method of contact: ${form.contact_method}`,
        `\n${form.message.trim()}`,
      ].filter(Boolean).join("\n").trim();
      await api.post("/leads", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        company: form.company.trim(),
        message,
        source: "contact-page",
        fax_number: form.fax_number, // honeypot: stays empty for real visitors
        elapsed_ms: Date.now() - openedAt.current,
      });
      setSentTo(form.email.trim());
    } catch (err) {
      setSubmitError(
        formatApiErrorDetail(err.response?.data?.detail) ||
          `We could not send your enquiry. Please try again, or email ${COMPANY.contactEmail}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="contact-page">
      <Suspense fallback={null}>
        <PresetReader onPreset={applyPreset} />
      </Suspense>
      <section className="border-b hairline bg-[#F3F5EF]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
          <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-[#102C2B] sm:text-5xl lg:text-6xl">Discuss your sourcing requirements.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#3D524F]">
            Tell us about your sourcing objectives or the procurement challenge you are facing. Our team will get in touch to understand how we can assist.
          </p>
        </div>
      </section>

      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1.5fr_1fr] lg:gap-16 lg:px-10">
          <div>
            {sentTo ? (
              <div role="status" tabIndex={-1} className="border hairline bg-white p-8 lg:p-10" data-testid="contact-success">
                <CheckCircle2 size={40} className="text-[#087F68]" aria-hidden="true" />
                <h2 className="mt-5 font-display text-2xl text-[#102C2B]">Thank you for contacting EEC.</h2>
                <p className="mt-4 leading-relaxed text-[#3D524F]">Our team has received your enquiry and will be in touch.</p>
                <Link href="/" className="eec-btn-primary mt-8 inline-flex">Back to homepage <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="relative border hairline bg-white p-6 sm:p-8 lg:p-10" aria-label="Sourcing enquiry form" data-testid="contact-form">
                <h2 className="mb-6 font-display text-2xl text-[#102C2B]">Enquiry form</h2>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <TextField name="name" label="Full name" value={form.name} onChange={set} error={errors.name} required autoComplete="name" />
                  <TextField name="company" label="Company name" value={form.company} onChange={set} error={errors.company} required autoComplete="organization" />
                  <TextField name="email" label="Business email" type="email" value={form.email} onChange={set} error={errors.email} required autoComplete="email" />
                  <TextField name="country" label="Country" value={form.country} onChange={set} error={errors.country} required autoComplete="country-name" />
                  <TextField name="phone" label="Telephone / WhatsApp" type="tel" inputMode="tel" value={form.phone} onChange={set} error={errors.phone} optional autoComplete="tel" />
                  <SelectField name="industry" label="Product or industry (optional)" value={form.industry} onChange={set} error={errors.industry} options={industryLabels} placeholder="Select an industry" />
                  <div className="md:col-span-2">
                    <SelectField name="service" label="Service required (optional)" value={form.service} onChange={set} error={errors.service} options={serviceLabels} placeholder="Select a service" />
                  </div>
                  <TextAreaField name="message" label="Describe your sourcing requirements" required rows={6} value={form.message} onChange={set} error={errors.message} placeholder="Product, sourcing challenge or procurement objectives..." />
                  <div className="md:col-span-2">
                    <SelectField name="contact_method" label="Preferred method of contact (optional)" value={form.contact_method} onChange={set} error={errors.contact_method} options={methodLabels} placeholder="No preference" />
                  </div>

                  <p className="flex gap-3 border border-[#DFE5DA] bg-[#F3F5EF] p-4 text-sm leading-relaxed text-[#3D524F] md:col-span-2">
                    <ShieldAlert size={18} className="mt-0.5 shrink-0 text-[#087F68]" aria-hidden="true" />
                    <span>Please do not attach or paste confidential documents or sensitive commercial information here. We will agree a secure way to share these once we have spoken.</span>
                  </p>

                  <HoneypotField value={form.fax_number} onChange={set} />
                  <ConsentCheckbox name="consent" checked={form.consent} onChange={set} error={errors.consent}>
                    I have read the{" "}
                    <Link href="/privacy-policy" className="text-[#087F68] underline" target="_blank">Privacy Policy</Link>{" "}
                    and agree that {COMPANY.legalName} may use my details to reply to this enquiry.
                  </ConsentCheckbox>
                </div>

                {submitError && <p role="alert" className="mt-5 text-sm text-[#B42318]" data-testid="contact-error">{submitError}</p>}

                <button type="submit" disabled={submitting} className="eec-btn-primary mt-6 disabled:opacity-60" data-testid="contact-submit">
                  {submitting ? (<><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Sending</>) : (<>Submit enquiry <ArrowUpRight size={16} aria-hidden="true" /></>)}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-8" aria-label="Company contact information">
            <h2 className="font-display text-2xl text-[#102C2B]">Company contact information</h2>
            <ContactItem icon={MapPin} label="Elan Exports Consultancy Pte. Ltd.">
              <address className="not-italic" data-testid="contact-address">
                {COMPANY.addressStreet}<br />
                {COMPANY.addressCity} {COMPANY.addressPostalCode}<br />
                <span className="text-sm text-[#5A6B68]">{COMPANY.registrationNumberLabel}: {COMPANY.registrationNumber}</span>
              </address>
            </ContactItem>
            <ContactItem icon={Mail} label="Email">
              <a href={`mailto:${COMPANY.contactEmail}`} className="underline underline-offset-2 hover:no-underline" data-testid="contact-email">{COMPANY.contactEmail}</a>
            </ContactItem>
            <ContactItem icon={Phone} label="Telephone / WhatsApp">
              <a href={COMPANY.phoneHref} className="underline underline-offset-2 hover:no-underline" data-testid="contact-phone">{COMPANY.phone}</a>
              <a href={COMPANY.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 text-sm font-medium text-[#087F68] hover:underline" data-testid="contact-whatsapp">
                <MessageCircle size={15} aria-hidden="true" /> Message us on WhatsApp
              </a>
            </ContactItem>
            <p className="border-t hairline pt-6 text-sm leading-relaxed text-[#3D524F]">
              For privacy requests or to ask us to delete your data, see our{" "}
              <Link href="/data-deletion" className="text-[#087F68] underline underline-offset-2">Data Deletion page</Link>{" "}
              or <Link href="/privacy-policy" className="text-[#087F68] underline underline-offset-2">Privacy Policy</Link>.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
