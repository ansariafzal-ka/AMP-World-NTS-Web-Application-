import React from "react";
import SectionCard from "./SectionCard";

export default function QuestionPapersSection() {
  return (
    <SectionCard id="question-papers" title="QUESTION PAPERS">
      <div className="p-5 sm:p-6 text-xs sm:text-sm text-zinc-800">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-amber-900">
          <p className="font-bold">
            Note: Question papers will be made available 24 hours prior to the examination.
          </p>
          <p className="mt-1 font-semibold text-zinc-700">
            The examination is scheduled for <span className="font-bold text-[#3D0C13]">Saturday, 5th December 2026</span>.
          </p>
          <ul className="mt-3 space-y-1.5 list-disc list-inside text-xs sm:text-sm text-zinc-700 font-normal">
            <li>The Question Papers for printing can be downloaded from below.</li>
            <li>Please complete the printing and packaging on 4th December 2026.</li>
            <li>Please Print at least 5 question papers of each category and class extra for the safer side.</li>
            <li>The best way to manage this is to Print One Copy of Each Question Paper and do Photo Copy (xerox) for the rest.</li>
          </ul>
        </div>
      </div>
    </SectionCard>
  );
}
