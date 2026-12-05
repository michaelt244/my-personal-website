import { BentoHero } from "@/components/BentoHero";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { HonorsAndStack } from "@/components/HonorsAndStack";
import { Navbar } from "@/components/Navbar";
import { Projects } from "@/components/Projects";
import { focusRing } from "@/lib/styles";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        // Parked above the viewport until focused (keyboard users only see it then).
        className={`fixed left-4 top-4 z-[60] -translate-y-[200%] rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg focus:translate-y-0 ${focusRing}`}
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <BentoHero />
        <Experience />
        <Projects />
        <HonorsAndStack />
      </main>
      <Footer />
    </>
  );
}
