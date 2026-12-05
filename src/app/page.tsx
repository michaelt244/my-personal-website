import { BentoHero } from "@/components/BentoHero";
import { Experience } from "@/components/Experience";
import { Navbar } from "@/components/Navbar";
import { Projects } from "@/components/Projects";

const sections = [
  { id: "contact", title: "Contact" },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <BentoHero />
        <Experience />
        <Projects />
        {sections.map((s) => (
          <section
            key={s.id}
            id={s.id}
            className="mx-auto min-h-[60vh] max-w-5xl scroll-mt-24 px-6 py-24"
          >
            <h2 className="font-display text-4xl font-bold">{s.title}</h2>
          </section>
        ))}
      </main>
    </>
  );
}
