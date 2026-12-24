import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MailQuestion } from "lucide-react";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact information status for ${siteConfig.name}.`,
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  const hasContactInfo = Boolean(
    siteConfig.contact.email ||
      siteConfig.contact.phone ||
      siteConfig.contact.address
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-20">
      <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-sm sm:p-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-charcoal-950 text-gold-400">
          <MailQuestion className="h-6 w-6" aria-hidden="true" />
        </span>

        <h1 className="font-display mt-5 text-3xl font-bold tracking-tight text-charcoal-950 sm:text-4xl">
          Contact
        </h1>

        {hasContactInfo ? (
          <dl className="mt-5 space-y-3 text-sm text-stone-700">
            {siteConfig.contact.email && (
              <div>
                <dt className="font-semibold text-charcoal-950">Email</dt>
                <dd>{siteConfig.contact.email}</dd>
              </div>
            )}
            {siteConfig.contact.phone && (
              <div>
                <dt className="font-semibold text-charcoal-950">Phone</dt>
                <dd>{siteConfig.contact.phone}</dd>
              </div>
            )}
            {siteConfig.contact.address && (
              <div>
                <dt className="font-semibold text-charcoal-950">Address</dt>
                <dd>{siteConfig.contact.address}</dd>
              </div>
            )}
          </dl>
        ) : (
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-stone-600 sm:text-base">
            <p>
              Official contact details for {siteConfig.name} will be added in a
              future update once support channels are configured.
            </p>
            <p className="rounded-2xl bg-cream-50 p-4 text-xs text-stone-600 ring-1 ring-cream-200 sm:text-sm">
              In Phase 1, no contact form or backend mail service is connected,
              so we do not display placeholder email addresses, phone numbers,
              or non-functional submission forms.
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/hairstyles"
            className="inline-flex items-center gap-2 rounded-xl bg-charcoal-950 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-charcoal-800"
          >
            <span>Explore Hairstyles</span>
            <ArrowRight className="h-4 w-4 text-gold-400" aria-hidden="true" />
          </Link>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-5 py-2.5 text-sm font-semibold text-charcoal-900 transition hover:border-gold-400"
          >
            <span>About {siteConfig.name}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
