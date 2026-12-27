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

        {isBuilder ? (
          <div className="flex items-center gap-3">
            <Link
              href="/#templates"
              className="hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-[510] text-[var(--muted)] transition-colors hover:text-[var(--fg)] sm:inline-flex"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              Templates
            </Link>
            <span
              className="builder-nav-pill inline-flex -rotate-2 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11.5px] font-[590] leading-none text-[#15130C] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)]"
              style={{ backgroundColor: "var(--fun-lime)" }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="4" y="10" width="16" height="11" rx="2.5" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <span className="hidden md:inline">Stays on your device</span>
              <span className="md:hidden">No sign-up</span>
            </span>
          </div>
        ) : (
          <nav aria-label="Site" className="flex items-center">
            <Link
              href="/resume-builder"
              className="cta-primary inline-flex h-8 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-[510]"
            >
              Open builder
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};
