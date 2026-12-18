import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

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
        <section className="py-12 sm:py-16 lg:py-20 bg-zinc-50">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-zinc-200 bg-white shadow-xs overflow-hidden">
              {/* Card Header */}
              <div className="border-b border-zinc-200 bg-rose-50/40 px-6 py-5 sm:px-8 sm:py-6">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#610D17]">
                  National Talent Search 2026
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-zinc-900">
                  AFTER-EXAM INSTRUCTIONS
                </h2>
              </div>

              {/* Instructions List */}
              <ol className="divide-y divide-zinc-200/80 px-6 sm:px-8">
                <li className="flex items-start gap-4 py-5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#610D17] text-xs font-bold text-white mt-0.5">
                    1
                  </span>
                  <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                    <strong className="font-bold text-zinc-900">Result Announcement:</strong>{" "}
                    The results of the AMP National Talent Search 2026 will be announced on{" "}
                    <strong className="font-semibold text-zinc-900">Tuesday, 26 January 2027</strong>.
                  </p>
                </li>

                <li className="flex items-start gap-4 py-5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#610D17] text-xs font-bold text-white mt-0.5">
                    2
                  </span>
                  <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                    <strong className="font-bold text-zinc-900">
                      Edit Registration &amp; Select Training Partner:
                    </strong>{" "}
                    After completing the examination, you can edit your registration details and
                    select your preferred Training Partner.
                  </p>
                </li>

                <li className="flex items-start gap-4 py-5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#610D17] text-xs font-bold text-white mt-0.5">
                    3
                  </span>
                  <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                    To know more about the available Training Partners and scholarship seats, visit:{" "}
                    <a
                      href="https://tinyurl.com/AMPNTSScholarshipSeat2026"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#610D17] underline underline-offset-2 hover:text-[#3D0C13] break-all transition-colors"
                    >
                      https://tinyurl.com/AMPNTSScholarshipSeat2026
                    </a>
                  </p>
                </li>

                <li className="flex items-start gap-4 py-5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#610D17] text-xs font-bold text-white mt-0.5">
                    4
                  </span>
                  <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                    <strong className="font-bold text-zinc-900">Counselling Sessions:</strong>{" "}
                    The Top 500 students from each category will receive counselling sessions
                    through their selected Training Partners to guide them in planning their future
                    education and career.
                  </p>
                </li>

                <li className="flex items-start gap-4 py-5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#610D17] text-xs font-bold text-white mt-0.5">
                    5
                  </span>
                  <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                    <strong className="font-bold text-zinc-900">Counselling Start Date:</strong>{" "}
                    The counselling sessions will begin on{" "}
                    <strong className="font-semibold text-zinc-900">Monday, 1 February 2027</strong>.
                  </p>
                </li>

                <li className="flex items-start gap-4 py-5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#610D17] text-xs font-bold text-white mt-0.5">
                    6
                  </span>
                  <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                    <strong className="font-bold text-zinc-900">Training Partner List:</strong>{" "}
                    The list of available Training Partners is provided{" "}
                    <Link
                      href="/Sponsorship_And_Partnership#training-partners"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#610D17] underline underline-offset-2 hover:text-[#3D0C13] transition-colors"
                    >
                      here
                    </Link>
                    . Please review the list before selecting your preferred Training Partner during
                    registration.
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
