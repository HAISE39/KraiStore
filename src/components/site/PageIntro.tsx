import type { ReactNode } from "react";

interface PageIntroProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
}

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <section className="relative overflow-hidden pb-10 pt-28 sm:pb-12 sm:pt-36">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(76,29,149,0.34),_transparent_55%),linear-gradient(180deg,#0B0716_0%,#07050D_100%)]" />
        <div className="bg-grid fade-mask-b absolute inset-x-0 top-0 h-[420px] opacity-45" />
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-brand/15 blur-[110px]" />
        <span className="absolute right-0 top-16 select-none font-display text-[18vw] font-extrabold leading-none tracking-[-0.08em] text-white/[0.018] lg:right-8 lg:text-[200px]">
          KRAI
        </span>
      </div>
      <div className="shell">
        <div className="max-w-3xl animate-fade-up">
          <span className="eyebrow">
            <span className="h-1 w-1 rounded-full bg-brand" />
            {eyebrow}
          </span>
          <h1 className="mt-5 font-display text-[36px] font-extrabold leading-[1.05] tracking-[-0.04em] text-white sm:text-5xl lg:text-[58px]">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base sm:leading-8">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
