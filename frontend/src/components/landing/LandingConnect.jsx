"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, CheckCircle2, Mail, Phone } from "lucide-react";
import { api, formatApiErrorDetail } from "@/lib/api";
import { COMPANY } from "@/constants/company";
import { LANDING_CONNECT } from "@/constants/landing";
import { TextField, TextAreaField, SelectField, ConsentCheckbox, HoneypotField, focusFirstError } from "@/components/forms/FormControls";

const FIELD_ORDER = ["name", "company", "email", "country", "assistance", "message", "consent"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Please enter your name.";
  if (!f.company.trim()) e.company = "Please enter your company name.";
  if (!f.email.trim()) e.email = "Please enter your business email.";
  else if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!f.country.trim()) e.country = "Please tell us your country.";
  if (!f.assistance) e.assistance = "Please choose what you would like assistance with.";
  if (f.message.trim().length > 4000) e.message = "Please keep this under 4,000 characters.";
  if (!f.consent) e.consent = "Please confirm you have read the Privacy Policy.";
  return e;
}

export default function LandingConnect() {
  const c = LANDING_CONNECT;
  const [form, setForm] = useState({ name: "", company: "", email: "", country: "", assistance: "", message: "", consent: false, fax_number: "" });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const openedAt = useRef(Date.now());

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
      // The leads API stores one message field, so the structured answers are folded into it.
      const message = [
        `Needs help with: ${form.assistance}`,
        `Country: ${form.country.trim()}`,
        form.message.trim() ? `\n${form.message.trim()}` : "",
      ].join("\n").trim();
      await api.post("/leads", {
        name: form.name.trim(),
        email: form.email.trim(),
        company: form.company.trim(),
        message,
        source: "homepage",
        fax_number: form.fax_number,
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
    <section id="connect" className="scroll-mt-20 py-16 lg:py-24 border-t hairline bg-[#F5F9FC]" data-testid="connect-section">
      <div className="mx-auto max-w-7xl px-5 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-5">
          <span className="overline">{c.overline}</span>
          <h2 className="font-display text-4xl lg:text-5xl text-[#012D76] tracking-tight mt-5">{c.heading}</h2>
          <p className="mt-6 text-[#3A4759] leading-relaxed">{c.body}</p>
          <p className="mt-4 text-[#012D76] font-medium">{c.reassurance}</p>
          <div className="mt-8 space-y-3 text-sm text-[#3A4759]">
            <a href={`mailto:${COMPANY.contactEmail}`} className="flex items-center gap-3 hover:text-[#012D76] hover:underline" data-testid="connect-email">
              <Mail size={16} aria-hidden="true" /> {COMPANY.contactEmail}
            </a>
            <a href={COMPANY.phoneHref} className="flex items-center gap-3 hover:text-[#012D76] hover:underline">
              <Phone size={16} aria-hidden="true" /> {COMPANY.phone}
            </a>
          </div>
          <p className="mt-10 text-sm text-[#3A4759] border-t hairline pt-6">
            {c.supplierNote.lead}{" "}
            <Link href={c.supplierNote.href} className="text-[#012D76] underline underline-offset-2">{c.supplierNote.label}</Link>
          </p>
        </div>

        <div className="lg:col-span-7">
          {sentTo ? (
            <div role="status" tabIndex={-1} className="border hairline bg-white p-8 lg:p-10" data-testid="connect-success">
              <CheckCircle2 size={40} className="text-[#2E7D32]" aria-hidden="true" />
              <h3 className="font-display text-2xl text-[#012D76] mt-5">Thank you, we have your enquiry.</h3>
              <p className="mt-4 text-[#3A4759] leading-relaxed">
                We will reply to {sentTo}, usually within two working days. If it is urgent, email{" "}
                <a href={`mailto:${COMPANY.contactEmail}`} className="underline text-[#012D76]">{COMPANY.contactEmail}</a>.
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="relative border hairline bg-white p-6 sm:p-8 lg:p-10" aria-label="Sourcing enquiry form" data-testid="connect-form">
              <h3 className="font-display text-2xl text-[#012D76] mb-6">{c.formHeading}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <TextField name="name" label="Full name" value={form.name} onChange={set} error={errors.name} required autoComplete="name" />
                <TextField name="company" label="Company name" value={form.company} onChange={set} error={errors.company} required autoComplete="organization" />
                <TextField name="email" label="Business email" type="email" value={form.email} onChange={set} error={errors.email} required autoComplete="email" />
                <TextField name="country" label="Country" value={form.country} onChange={set} error={errors.country} required autoComplete="country-name" />
                <div className="md:col-span-2">
                  <SelectField name="assistance" label="What would you like assistance with?" value={form.assistance} onChange={set} error={errors.assistance} required options={c.assistanceOptions} placeholder="Select one" />
                </div>
                <TextAreaField name="message" label="Tell us a little about your requirements" optional rows={5} value={form.message} onChange={set} error={errors.message} placeholder={c.messagePlaceholder} />
                <HoneypotField value={form.fax_number} onChange={set} />
                <ConsentCheckbox name="consent" checked={form.consent} onChange={set} error={errors.consent}>
                  I have read the{" "}
                  <Link href="/privacy-policy" className="text-[#012D76] underline" target="_blank">Privacy Policy</Link>{" "}
                  and agree that {COMPANY.legalName} may use my details to reply to this enquiry.
                </ConsentCheckbox>
              </div>
              {submitError && <p role="alert" className="mt-5 text-sm text-[#B42318]" data-testid="connect-error">{submitError}</p>}
              <button type="submit" disabled={submitting} className="eec-btn-primary mt-6 disabled:opacity-60" data-testid="connect-submit">
                {submitting ? (<><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Sending</>) : (<>Submit enquiry <ArrowUpRight size={16} aria-hidden="true" /></>)}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
