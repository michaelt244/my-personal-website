import { Navbar } from "@/components/Navbar";

const sections = [
  { id: "about", title: "About" },
  { id: "experience", title: "Experience" },
  { id: "projects", title: "Projects" },
  { id: "contact", title: "Contact" },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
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
