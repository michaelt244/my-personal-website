import { ContactTerminal } from "@/components/ContactTerminal";

export function Footer() {
  return (
    <footer id="contact" className="border-t border-line bg-plate">
      <div className="mx-auto max-w-7xl px-5 pb-20 pt-20 sm:px-8 sm:pb-28 sm:pt-28">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <div>
            <h2 className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">Say hi</h2>
            <p className="mt-4 max-w-[36ch] text-lg leading-relaxed text-ink-2">
              Send me a message if you&apos;re working on cool tech or just want to chat. I&apos;m looking for Summer and
              Fall 2027 backend and infra internships.
            </p>
          </div>
          <ContactTerminal />
        </div>
      </div>
    </footer>
  );
}
