import type { Metadata } from "next";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "NTS 2026 Result - Coming Soon | AMP National Talent Search",
  description:
    "Official Results for AMP National Talent Search (NTS) 2026. Results will be announced on 26 January 2027 by 7:00 PM.",
};

export default function NTS2026ResultPage() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 font-sans text-zinc-900">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <section className="relative flex-1 overflow-hidden bg-gradient-to-b from-[#420B13] via-[#5E0E1C] to-[#911628] text-white py-20 sm:py-28 lg:py-32 flex flex-col items-center justify-center">
          {/* Luminous crimson and rose ambient glow */}
          <div
            className="pointer-events-none absolute -bottom-32 left-1/2 -translate-x-1/2 h-[350px] w-full max-w-7xl rounded-full bg-[#B81E34]/30 blur-[120px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 -right-20 h-[450px] w-[450px] rounded-full bg-[#9E1528]/35 blur-[100px]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center text-center">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-zinc-200 uppercase backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
              <span>OFFICIAL RESULTS - NTS 2026</span>
            </div>

            {/* Main Heading */}
            <h1 className="mt-5 text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
              National Talent Search 2026 Results Coming Soon
            </h1>

            {/* Description */}
            <p className="mt-4 text-base sm:text-lg md:text-xl text-zinc-200 leading-relaxed font-normal max-w-2xl">
              Results will be announced on 26 January 2027 by 7:00 PM.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
