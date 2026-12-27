import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "./SectionHeading";
import { WHY_ICONS } from "./home-data";

export function WhySection({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle: string;
  items: { title: string; body: string }[];
}) {
  return (
    <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
      <div aria-hidden className="home-glow left-[-6%] top-1/4 h-80 w-80 bg-vx-accent/[0.08]" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading eyebrow="Why Recoverly" title={title} subtitle={subtitle} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((w, i) => {
            const Icon = WHY_ICONS[i % WHY_ICONS.length];
            return (
              <Reveal key={`${w.title}-${i}`} delay={(i % 3) * 80}>
                <div className="home-card h-full rounded-2xl border border-vx-border bg-ink-850 p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-vx-primary/15 text-vx-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-white">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-vx-mutedfg">{w.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
