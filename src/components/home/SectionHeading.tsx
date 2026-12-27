import type { ReactNode } from "react";

export const gradientText = "bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  align?: "center" | "left";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div className={`${centered ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} ${className}`}>
      {eyebrow && (
        <p
          className={`inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-vx-primary ${
            centered ? "justify-center" : ""
          }`}
        >
          <span className="h-1 w-1 rounded-full bg-vx-primary" aria-hidden />
          {eyebrow}
        </p>
      )}
      <h2
        className={`${eyebrow ? "mt-3" : ""} text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-[2.75rem] md:leading-tight`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-sm leading-relaxed text-vx-mutedfg sm:text-base ${centered ? "mx-auto" : ""}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
