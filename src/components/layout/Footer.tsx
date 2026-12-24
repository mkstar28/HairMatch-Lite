"use client";

import React from "react";
import Link from "next/link";
import { Scissors } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useLanguage } from "@/components/providers/LanguageProvider";

export function Footer() {
  const { t } = useLanguage();

  const footerLinks = [
    { href: "/hairstyles", label: t.footer.explore },
    { href: "/quiz", label: t.footer.quiz },
    { href: "/grooming-guide", label: t.footer.guide },
    { href: "/about", label: t.footer.about },
    { href: "/privacy", label: t.footer.privacy },
    { href: "/contact", label: t.footer.contact },
  ];

  return (
    <footer className="border-t border-charcoal-800 bg-charcoal-950 text-cream-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-cream-50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold-500/40 bg-charcoal-900 text-gold-400">
                <Scissors className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                {siteConfig.name}
              </span>
            </Link>
            <p className="mt-2 max-w-xs text-sm text-stone-400">
              {t.common.tagline}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-cream-200 transition-colors hover:text-gold-300"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-charcoal-800 pt-6 text-xs text-stone-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. Phase 1 Discovery Edition.
          </p>
          <p data-testid="creator-branding" className="tracking-wide text-stone-400">
            {siteConfig.creator.creditPrefix}{" "}
            <span className="font-semibold text-gold-400">
              {siteConfig.creator.name}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
