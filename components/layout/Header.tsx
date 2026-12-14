"use client";

import { FC } from "react";
import Link from "next/link";
import { signupUrl } from "@/lib/site";
import { ApiLayerLogo } from "@/components/ui/ApiLayerLogo";

const navItems: { label: string; href: string; external?: boolean }[] = [
  { label: "Converter", href: "/#converter" },
  { label: "Charts", href: "/#charts" },
  { label: "Compare", href: "/compare" },
  { label: "News", href: "/#news" },
  {
    label: "API",
    href: "https://apilayer.com/products/exchangerate/",
    external: true,
  },
];

export const Header: FC = () => {
  return (
    <header className="sticky top-0 z-30 border-b border-(--color-border) bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center gap-8 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="grid size-10 place-items-center rounded-lg bg-(--color-brand) text-white" aria-label="GlobalRates home">
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M5 22 L12 15 L18 19 L27 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M21 9 L27 9 L27 15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <div className="flex flex-col leading-none">
            <Link href="/" className="text-xl font-bold tracking-tight text-(--color-text)">
              Global<span className="text-(--color-brand)">Rates</span>
            </Link>
            <a
              href="https://apilayer.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit APILayer"
              className="mt-1 flex items-center gap-1 text-[11px] text-(--color-text-dim) transition-opacity hover:opacity-80"
            >
              <span>by</span>
              <ApiLayerLogo size={12} />
            </a>
          </div>
        </div>

        <nav className="hidden items-center gap-1 text-[15px] font-semibold md:flex" aria-label="Main">
          {navItems.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 text-(--color-text) underline-offset-[6px] transition-colors hover:text-(--color-brand) hover:underline"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="px-3 py-2 text-(--color-text) underline-offset-[6px] transition-colors hover:text-(--color-brand) hover:underline"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <a
            href={signupUrl("header")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-lg bg-(--color-brand) px-5 text-sm font-semibold text-white transition-colors hover:bg-(--color-brand-hover)"
          >
            Get a free API key
          </a>
        </div>
      </div>
    </header>
  );
};
