"use client";

import React, { useState } from "react";
import { Linkedin, Facebook, Mail, Link2, Check } from "lucide-react";

const XIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// Share an article on LinkedIn and other platforms. `url` is the absolute address of the article.
export default function ShareButtons({ url, title, compact = false }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, Icon: Linkedin },
    { label: "Share on X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`, Icon: XIcon },
    { label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: Facebook },
    { label: "Share by email", href: `mailto:?subject=${t}&body=${u}`, Icon: Mail, internal: true },
  ];
  const size = compact ? "h-9 w-9" : "h-10 w-10";
  const cls = `flex ${size} items-center justify-center rounded-full border border-[#102C2B]/25 text-[#102C2B] transition-colors hover:border-[#087F68] hover:text-[#087F68]`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  return (
    <div className="flex items-center gap-2" role="group" aria-label={`Share ${title}`}>
      {!compact && <span className="mr-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#5A6B68]">Share</span>}
      {links.map(({ label, href, Icon, internal }) => (
        <a key={label} href={href} aria-label={label} className={cls} {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
          <Icon size={15} aria-hidden="true" />
        </a>
      ))}
      <button type="button" onClick={copy} aria-label={copied ? "Link copied" : "Copy link"} className={cls}>
        {copied ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
      </button>
    </div>
  );
}
