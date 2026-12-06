import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Route } from "@/components/Route";
import { Trophies } from "@/components/Trophies";
import { TechStack } from "@/components/TechStack";
import { Intro, Stage } from "@/components/Stage";
import { focusRing } from "@/lib/styles";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        // Parked above the viewport until focused (keyboard users only see it then).
        className={`fixed left-4 top-3 z-[60] -translate-y-[200%] rounded-[3px] bg-ink px-4 py-2 text-sm font-medium text-ground focus:translate-y-0 ${focusRing}`}
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Intro />
        <Route />
        <Stage />
        <Trophies />
        <TechStack />
      </main>
      <Footer />
    </>
  );
}
