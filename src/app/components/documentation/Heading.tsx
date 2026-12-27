import { cx } from "lib/cx";

const HEADING_CLASSNAMES = {
  1: "text-[28px] font-[590] leading-[34px] tracking-[-0.02em]",
  2: "text-[20px] font-[590] leading-[28px] tracking-[-0.02em]",
  3: "text-[17px] font-[590] leading-[24px]",
};

export const Heading = ({
  level = 1,
  children,
  className = "",
}: {
  level?: 1 | 2 | 3;
  smallMarginTop?: boolean;
  children: React.ReactNode;
  className?: string;
}) => {
  const Component = `h${level}` as const;
  return (
    <Component
      className={cx(
        "mt-[2em] text-[var(--fg)]",
        HEADING_CLASSNAMES[level],
        className
      )}
    >
      {children}
    </Component>
  );
};
