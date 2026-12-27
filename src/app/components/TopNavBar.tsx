"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "components/Brand";

export const TopNavBar = () => {
  const pathname = usePathname();

  if (pathname === "/") return null;

  const isBuilder = pathname === "/resume-builder";

  return (
    <header
      aria-label="Site Header"
      className="sticky top-0 z-40 h-16 w-full border-b"
      style={{
        backgroundColor: "rgba(11,11,11,0.8)",
        borderColor: "rgba(255,255,255,0.08)",
        WebkitBackdropFilter: "blur(20px)",
        backdropFilter: "blur(20px)",
      }}
    >
      <div className="mx-auto flex h-full w-full max-w-[1344px] items-center justify-between gap-4 px-6">
        <Link
          href="/"
          className="flex items-center rounded-md"
          aria-label="NoiceResume home"
        >
          <BrandLogo className="text-[17px]" />
        </Link>

        <nav aria-label="Site" className="flex items-center gap-1.5">
          <Link
            href="/"
            className="inline-flex h-8 items-center rounded-full px-3 text-[13px] font-normal transition-colors hover:text-[var(--fg)]"
            style={{ color: "var(--muted)" }}
          >
            Home
          </Link>
          {!isBuilder && (
            <Link
              href="/resume-builder"
              className="cta-primary inline-flex h-8 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-[510]"
            >
              Open builder
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};
