import type { Metadata } from "next";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import TrainingPartnersSection from "@/components/ui/TrainingPartnersSection";

export const metadata: Metadata = {
  title: "NTS 2026 Result - Coming Soon | AMP National Talent Search",
  description:
    "Official Results for AMP National Talent Search (NTS) 2026. Results will be announced on 26 January 2027.",
};

export default function NTS2026ResultPage() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 font-sans text-zinc-900">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <section className="relative overflow-hidden bg-gradient-to-b from-[#420B13] via-[#5E0E1C] to-[#911628] text-white py-16 sm:py-24 lg:py-28 flex flex-col items-center justify-center">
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
              Results will be announced on 26 January 2027.
            </p>
          </div>
        </section>

        {/* After-Exam Instructions Section */}
        <section className="pt-12 pb-2 sm:pt-16 sm:pb-4 bg-zinc-50/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 sm:p-10 lg:p-12 shadow-sm">
              {/* Header */}
              <div className="text-center pb-7 border-b border-zinc-100">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6828] mb-2">
                  National Talent Search 2026
                </p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight text-[#610D17] font-serif">
                  AFTER-EXAM INSTRUCTIONS
                </h2>
                <div className="w-16 h-1 bg-[#C89D4B] rounded-full mx-auto mt-3" />
              </div>

              {/* Instructions List */}
              <ol className="mt-6 max-w-4xl mx-auto divide-y divide-zinc-100">
                <li className="flex items-baseline gap-3.5 py-4 px-3 rounded-lg hover:bg-[#FDF8F8] transition-colors">
                  <span className="text-sm sm:text-base font-bold text-[#610D17] w-6 shrink-0 text-right font-mono select-none">
                    1.
                  </span>
                  <p className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed flex-1">
                    <strong className="font-semibold text-zinc-900">Result Announcement:</strong>{" "}
                    The results of the AMP National Talent Search 2026 will be announced on{" "}
                    <strong className="font-semibold text-zinc-900">Tuesday, 26 January 2027</strong>.
                  </p>
                </li>

                <li className="flex items-baseline gap-3.5 py-4 px-3 rounded-lg hover:bg-[#FDF8F8] transition-colors">
                  <span className="text-sm sm:text-base font-bold text-[#610D17] w-6 shrink-0 text-right font-mono select-none">
                    2.
                  </span>
                  <p className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed flex-1">
                    <strong className="font-semibold text-zinc-900">
                      Edit Registration &amp; Select Training Partner:
                    </strong>{" "}
                    After completing the examination, you can edit your registration details and
                    select your preferred Training Partner.
                  </p>
                </li>

                <li className="flex items-baseline gap-3.5 py-4 px-3 rounded-lg hover:bg-[#FDF8F8] transition-colors">
                  <span className="text-sm sm:text-base font-bold text-[#610D17] w-6 shrink-0 text-right font-mono select-none">
                    3.
                  </span>
                  <p className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed flex-1 min-w-0">
                    To know more about the available Training Partners and scholarship seats, visit:
                    <br />
                    <a
                      href="https://tinyurl.com/AMPNTSScholarshipSeat2026"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-semibold text-[#610D17] underline underline-offset-2 hover:text-[#3D0C13] break-words transition-colors"
                    >
                      https://tinyurl.com/AMPNTSScholarshipSeat2026
                    </a>
                  </p>
                </li>

                <li className="flex items-baseline gap-3.5 py-4 px-3 rounded-lg hover:bg-[#FDF8F8] transition-colors">
                  <span className="text-sm sm:text-base font-bold text-[#610D17] w-6 shrink-0 text-right font-mono select-none">
                    4.
                  </span>
                  <p className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed flex-1">
                    <strong className="font-semibold text-zinc-900">Counselling Sessions:</strong>{" "}
                    The Top 500 students from each category will receive counselling sessions
                    through their selected Training Partners to guide them in planning their future
                    education and career.
                  </p>
                </li>

                <li className="flex items-baseline gap-3.5 py-4 px-3 rounded-lg hover:bg-[#FDF8F8] transition-colors">
                  <span className="text-sm sm:text-base font-bold text-[#610D17] w-6 shrink-0 text-right font-mono select-none">
                    5.
                  </span>
                  <p className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed flex-1">
                    <strong className="font-semibold text-zinc-900">Counselling Start Date:</strong>{" "}
                    The counselling sessions will begin on{" "}
                    <strong className="font-semibold text-zinc-900">Monday, 1 February 2027</strong>.
                  </p>
                </li>

                <li className="flex items-baseline gap-3.5 py-4 px-3 rounded-lg hover:bg-[#FDF8F8] transition-colors">
                  <span className="text-sm sm:text-base font-bold text-[#610D17] w-6 shrink-0 text-right font-mono select-none">
                    6.
                  </span>
                  <p className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed flex-1">
                    <strong className="font-semibold text-zinc-900">Training Partner List:</strong>{" "}
                    The list of available Training Partners is provided below.
                    <br />
                    Please review the list before selecting your preferred Training Partner during
                    registration.
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Training Partners Section */}
        <TrainingPartnersSection />
      </main>

      <Footer />
    </div>
  );
}
