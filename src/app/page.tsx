import { AboutTeaser } from "@/components/site/AboutTeaser";
import { CatalogExplorer } from "@/components/site/CatalogExplorer";
import { CategoryShowcase } from "@/components/site/CategoryShowcase";
import { Hero } from "@/components/site/Hero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export default function HomePage() {
  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main>
        <Hero />
        <CategoryShowcase />
        <section className="relative pb-8 pt-4 sm:pt-6">
          <div className="shell">
            <CatalogExplorer />
          </div>
        </section>
        <AboutTeaser />
      </main>
      <SiteFooter />
    </div>
  );
}
