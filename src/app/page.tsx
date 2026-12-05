import { BentoHero } from "@/components/BentoHero";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { HonorsAndStack } from "@/components/HonorsAndStack";
import { Navbar } from "@/components/Navbar";
import { Projects } from "@/components/Projects";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <BentoHero />
        <Experience />
        <Projects />
        <HonorsAndStack />
      </main>
      <Footer />
    </>
  );
}
