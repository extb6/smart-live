import Link from "next/link";

type Size = "sm" | "md" | "lg";

const markPx = { sm: 26, md: 32, lg: 40 };
const wordmarkHeight = { sm: 22, md: 28, lg: 34 };
const textClass = {
  sm: "text-[15px]",
  md: "text-[19px]",
  lg: "text-[23px]",
};

export function Logo({
  href = "/",
  size = "md",
  className = "",
  src = "/brand/recoverly-favicon.png",
  name = "Recoverly",
  showName = true,
  wordmark = "/brand/recoverly-logo.png",
  useWordmark = true,
}: {
  href?: string;
  compact?: boolean;
  showName?: boolean;
  size?: Size;
  className?: string;
  src?: string;
  name?: string;
  wordmark?: string;
  useWordmark?: boolean;
}) {
  const useImageWordmark = showName && useWordmark;
  return (
    <Link
      href={href}
      aria-label={`${name} home`}
      className={`group inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${className}`}
    >
      {useImageWordmark ? (
        <img
          src={wordmark}
          alt={name}
          style={{ height: wordmarkHeight[size], width: "auto" }}
          className="max-w-[190px] object-contain object-left transition-transform duration-300 group-hover:scale-[1.03] sm:max-w-[220px]"
        />
      ) : (
        <>
          <img
            src={src}
            alt=""
            aria-hidden="true"
            width={markPx[size]}
            height={markPx[size]}
            style={{ height: markPx[size], width: markPx[size] }}
            className="shrink-0 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          {showName && (
            <span
              className={`whitespace-nowrap bg-gradient-to-r from-brand-bright via-brand to-brand-cyan bg-clip-text font-bold leading-none tracking-[-0.03em] text-transparent ${textClass[size]}`}
            >
              {name}
            </span>
          )}
        </>
      )}
    </Link>
  );
}
