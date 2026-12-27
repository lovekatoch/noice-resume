export const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex rounded-full bg-[var(--accent-tint)] px-2 py-0.5 align-text-bottom text-xs font-[510] text-[var(--accent)] ring-1 ring-inset ring-[rgba(113,112,255,0.25)]">
    {children}
  </span>
);
