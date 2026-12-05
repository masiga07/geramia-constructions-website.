
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

export default function HealthAndSafety() {
  return (
    <div className="min-h-screen bg-navy">
      <Nav />

      <main className="container py-20">
        <div className="mx-auto w-full max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-lemon">
            Geramia Construction Ltd
          </p>

          <h1 className="mt-4 font-display text-4xl font-bold text-white md:text-5xl">
            Health &amp; Safety Policy
          </h1>

          <p className="mt-4 text-glacier/60">
            Read our official Health &amp; Safety Policy document below.
          </p>

          <div className="mt-8 overflow-hidden rounded-xl border border-glacier/15 bg-white">
            <iframe
              src="/documents/health-and-safety-policy.pdf"
              title="Geramia Health and Safety Policy"
              className="h-[75vh] min-h-[550px] w-full"
            />
          </div>

          <a
            href="/documents/health-and-safety-policy.pdf"
            download
            className="mt-6 inline-flex rounded-md bg-lemon px-6 py-3 font-semibold text-navy transition hover:opacity-90"
          >
            Download Health &amp; Safety Policy
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}