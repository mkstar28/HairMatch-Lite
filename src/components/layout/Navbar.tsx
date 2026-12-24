"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Heart, Menu, Scissors, Sparkles, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { LOCALE_NAMES } from "@/data/translations";
import { useFavorites } from "@/components/providers/FavoritesProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { trackCentralizedEvent } from "@/features/analytics/centralized";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types/hairstyle";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const { favoriteIds, isHydrated } = useFavorites();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/hairstyles", label: t.nav.explore },
    { href: "/quiz", label: t.nav.quiz },
    { href: "/virtual-try-on", label: t.nav.tryOn },
    { href: "/grooming-guide", label: t.nav.guide },
    {
      href: "/favorites",
      label: t.nav.favorites,
      badge: isHydrated && favoriteIds.length > 0 ? favoriteIds.length : 0,
    },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal-800 bg-charcoal-950/95 text-cream-50 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-gold-400"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-500/40 bg-charcoal-900 text-gold-400 transition group-hover:border-gold-400 group-hover:bg-charcoal-850">
            <Scissors className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-cream-50 sm:text-xl">
            {siteConfig.name}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  if (item.href === "/virtual-try-on") {
                    void trackCentralizedEvent({
                      eventName: "try_on_button_clicked",
                      featurePhase: "phase1",
                      metadata: { source: "navbar" },
                    });
                  }
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-charcoal-850 text-gold-300"
                    : "text-cream-200 hover:bg-charcoal-850/70 hover:text-cream-50"
                )}
              >
                {item.href === "/virtual-try-on" && (
                  <Sparkles className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                )}
                {item.href === "/favorites" && (
                  <Heart
                    className={cn(
                      "h-3.5 w-3.5",
                      active ? "fill-gold-400 text-gold-400" : ""
                    )}
                    aria-hidden="true"
                  />
                )}
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1.5 text-[11px] font-bold text-charcoal-950">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Right controls: Language Selector + Mobile Menu Button */}
        <div className="flex items-center gap-2">
          <div className="relative hidden items-center sm:flex">
            <Globe
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-gold-400"
              aria-hidden="true"
            />
            <label htmlFor="desktop-lang-select" className="sr-only">
              {t.nav.languageLabel}
            </label>
            <select
              id="desktop-lang-select"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              aria-label={t.nav.languageLabel}
              className="cursor-pointer rounded-lg border border-charcoal-700 bg-charcoal-900 py-1.5 pl-8 pr-3 text-xs font-medium text-cream-100 transition hover:border-gold-500/60 focus:border-gold-400 focus:outline-none"
            >
              {siteConfig.supportedLocales.map((code) => (
                <option key={code} value={code} className="bg-charcoal-900 text-cream-50">
                  {LOCALE_NAMES[code]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={menuOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-charcoal-700 bg-charcoal-900 text-cream-100 transition hover:border-gold-500/60 lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-charcoal-800 bg-charcoal-950 lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6"
          >
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-charcoal-850 text-gold-300"
                      : "text-cream-200 hover:bg-charcoal-900 hover:text-cream-50"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {item.href === "/favorites" && (
                      <Heart
                        className={cn(
                          "h-4 w-4",
                          active ? "fill-gold-400 text-gold-400" : ""
                        )}
                        aria-hidden="true"
                      />
                    )}
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1.5 text-xs font-bold text-charcoal-950">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}

            <div className="mt-3 border-t border-charcoal-800 pt-3 sm:hidden">
              <label
                htmlFor="mobile-lang-select"
                className="mb-1.5 block px-1 text-xs font-medium text-stone-400"
              >
                {t.nav.languageLabel}
              </label>
              <div className="relative">
                <Globe
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400"
                  aria-hidden="true"
                />
                <select
                  id="mobile-lang-select"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as Locale)}
                  className="w-full rounded-xl border border-charcoal-700 bg-charcoal-900 py-2.5 pl-10 pr-4 text-sm font-medium text-cream-100 focus:border-gold-400 focus:outline-none"
                >
                  {siteConfig.supportedLocales.map((code) => (
                    <option key={code} value={code}>
                      {LOCALE_NAMES[code]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
