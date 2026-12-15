import { useId } from "react";
import { cn } from "@/lib/format";

interface BrandMarkProps {
  className?: string;
  size?: number;
}

export function BrandMark({ className, size = 40 }: BrandMarkProps) {
  const id = useId().replace(/[:]/g, "");
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id={`krai-bg-${id}`} x1="4" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#241541" />
          <stop offset="0.55" stopColor="#130C24" />
          <stop offset="1" stopColor="#0A0714" />
        </linearGradient>
        <linearGradient id={`krai-line-${id}`} x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C4B5FD" />
          <stop offset="0.5" stopColor="rgb(var(--brand-rgb))" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id={`krai-k-${id}`} x1="14" y1="11" x2="35" y2="37" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D8C7FF" />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="45" height="45" rx="14" fill={`url(#krai-bg-${id})`} />
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="14"
        stroke={`url(#krai-line-${id})`}
        strokeOpacity="0.75"
        strokeWidth="1.5"
      />
      <path
        d="M15.5 12.5V35.5"
        stroke={`url(#krai-k-${id})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M31.8 12.5L18.8 24L32.5 35.5"
        stroke={`url(#krai-k-${id})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26.5 6.5L28.1 9.6L31.5 10.1L29.1 12.5L29.6 15.9L26.5 14.3L23.4 15.9L23.9 12.5L21.5 10.1L24.9 9.6L26.5 6.5Z"
        fill={`url(#krai-line-${id})`}
        transform="translate(5.5 1.5) scale(0.86)"
      />
      <circle cx="38.5" cy="35.5" r="2" fill="rgb(var(--brand-rgb))" />
    </svg>
  );
}

interface BrandProps {
  name: string;
  logoUrl?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  subtitle?: string;
}

const sizeMap = {
  sm: { mark: 32, text: "text-lg", sub: "text-[8px]" },
  md: { mark: 40, text: "text-xl sm:text-[22px]", sub: "text-[9px]" },
  lg: { mark: 48, text: "text-2xl", sub: "text-[10px]" },
};

export function Brand({ name, logoUrl, className, size = "md", subtitle }: BrandProps) {
  const sizing = sizeMap[size];
  const lower = name.toLowerCase();
  const hasStoreSuffix = lower.endsWith("store") && name.length > 5;
  const head = hasStoreSuffix ? name.slice(0, -5) : name;
  const tail = hasStoreSuffix ? name.slice(-5) : "";

  return (
    <span className={cn("inline-flex min-w-0 items-center gap-3", className)}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`Logo ${name}`}
          className="shrink-0 rounded-[13px] border border-white/10 object-cover"
          style={{ width: sizing.mark, height: sizing.mark }}
        />
      ) : (
        <BrandMark size={sizing.mark} />
      )}
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={cn(
            "truncate font-display font-extrabold tracking-[-0.03em] text-white",
            sizing.text,
          )}
        >
          {head}
          {tail ? <span className="brand-text-gradient">{tail}</span> : null}
        </span>
        {subtitle ? (
          <span
            className={cn(
              "mt-1.5 truncate font-display font-semibold uppercase tracking-[0.28em] text-white/40",
              sizing.sub,
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
