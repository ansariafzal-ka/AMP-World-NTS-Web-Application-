"use client";

import React, { useState, useRef, useEffect } from "react";
import SectionCard from "./SectionCard";
import { AllocationRow } from "./dashboardData";

interface QuestionPapersSectionProps {
  allocations?: AllocationRow[];
}

interface PaperRowConfig {
  key: string;
  classLabel: string;
  supportsSchoolMediums: boolean; // true for 8th, IX, X (supports English, Hindi, Urdu, Gujarati, Bengali, Tamil)
}

const ALL_PAPER_ROWS: PaperRowConfig[] = [
  { key: "8", classLabel: "8th", supportsSchoolMediums: true },
  { key: "9", classLabel: "IX", supportsSchoolMediums: true },
  { key: "10", classLabel: "X", supportsSchoolMediums: true },
  { key: "11_12", classLabel: "XI & XII", supportsSchoolMediums: false },
  { key: "senior", classLabel: "Senior College", supportsSchoolMediums: false },
];

export default function QuestionPapersSection({ allocations }: QuestionPapersSectionProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [qpMatrix, setQpMatrix] = useState<Record<string, string>>({});
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleDownloadClick = () => {
    setToastMessage("Question papers will be made available 24 hours prior to the examination, i.e., Friday, 18th December 2026 by 12:00 noon.");
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  useEffect(() => {
    let isMounted = true;
    async function fetchDynamicLinks() {
      try {
        const res = await fetch("/api/exam-center/global-config", { cache: "no-store" });
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && isMounted) {
          const matrixItem = json.data.find(
            (item: { ConfigKey: string; ConfigValue: string }) => item.ConfigKey === "QUESTION_PAPERS_MATRIX"
          );
          if (matrixItem && matrixItem.ConfigValue) {
            try {
              const parsed = JSON.parse(matrixItem.ConfigValue);
              if (parsed && typeof parsed === "object") {
                setQpMatrix(parsed);
              }
            } catch {
              // ignore
            }
          }
        }
      } catch {
        // Fall back gracefully
      }
    }

    fetchDynamicLinks();
    return () => {
      isMounted = false;
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  const renderDownloadCell = (rowKey: string, mediumKey: string, isSupported: boolean) => {
    if (!isSupported) {
      return <span className="text-zinc-400 select-none">-</span>;
    }
    const cellKey = `${rowKey}_${mediumKey}`;
    const directUrl = qpMatrix[cellKey]?.trim();

    if (directUrl) {
      return (
        <a
          href={directUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#3D0C13] hover:text-[#1a0508] underline underline-offset-2 cursor-pointer transition-colors"
        >
          Download
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={handleDownloadClick}
        className="font-semibold text-[#3D0C13] hover:text-[#1a0508] underline underline-offset-2 cursor-pointer transition-colors"
      >
        Download
      </button>
    );
  };

  // Determine which classes have allocated students
  const visibleRows = React.useMemo(() => {
    if (!allocations || allocations.length === 0) {
      return ALL_PAPER_ROWS;
    }

    // Check if there are any positive allocations at all
    const hasAnyAllocations = allocations.some((r) => Number(r.total) > 0);
    if (!hasAnyAllocations) {
      return ALL_PAPER_ROWS;
    }

    return ALL_PAPER_ROWS.filter((paperRow) => {
      if (paperRow.key === "8") {
        return allocations.some(
          (r) => (r.classLabel.includes("8") || r.classLabel.toLowerCase().includes("viii")) && Number(r.total) > 0
        );
      }
      if (paperRow.key === "9") {
        return allocations.some(
          (r) => (r.classLabel.includes("9") || r.classLabel.toUpperCase() === "IX") && Number(r.total) > 0
        );
      }
      if (paperRow.key === "10") {
        return allocations.some(
          (r) => (r.classLabel.includes("10") || r.classLabel.toUpperCase() === "X") && Number(r.total) > 0
        );
      }
      if (paperRow.key === "11_12") {
        return allocations.some(
          (r) =>
            (r.classLabel.toLowerCase().includes("junior") ||
              r.classLabel.includes("11") ||
              r.classLabel.includes("12") ||
              r.classLabel.includes("XI")) &&
            Number(r.total) > 0
        );
      }
      if (paperRow.key === "senior") {
        return allocations.some(
          (r) =>
            (r.classLabel.toLowerCase().includes("senior") ||
              r.classLabel.toLowerCase().includes("degree") ||
              r.classLabel.toLowerCase().includes("graduation")) &&
            Number(r.total) > 0
        );
      }
      return false;
    });
  }, [allocations]);

  return (
    <SectionCard id="question-papers" title="QUESTION PAPERS">
      <div className="p-5 sm:p-6 text-xs sm:text-sm text-zinc-800 space-y-4">

        {/* Official Guidelines Alert Box */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-amber-900">
          <p className="font-bold">
            Note: Question papers will be made available 24 hours prior to the examination, i.e., Friday, 18th December 2026 by 12:00 noon.
          </p>
          <p className="mt-1 font-semibold text-zinc-700">
            The examination is scheduled for <span className="font-bold text-[#3D0C13]">Saturday, 19th December 2026</span>.
          </p>
          <ul className="mt-3 space-y-1.5 list-disc list-inside text-xs sm:text-sm text-zinc-700 font-normal">
            <li>The Question Papers for printing can be downloaded from below.</li>
            <li>Please complete the printing on 18th December 2026.</li>
            <li>Please Print at least 5 question papers of each category and class extra for the safer side.</li>
            <li>The best way to manage this is to Print One Copy of Each Question Paper and do Photo Copy (xerox) for the rest.</li>
          </ul>
        </div>

        {/* In-Card Amber Notice Banner on Click */}
        {toastMessage && (
          <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-amber-700 hover:text-amber-900 text-sm font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Question Papers Download Table */}
        <div className="pt-1">
          <h3 className="font-bold text-zinc-900 text-sm sm:text-base mb-3">
            Links to Download the Question Papers:
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs sm:text-sm text-zinc-800 border border-zinc-200 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-zinc-50/80 border-b border-zinc-200 text-zinc-500 font-bold uppercase tracking-wider text-[11px]">
                  <th scope="col" className="py-2.5 px-4 text-left border-r border-zinc-200">Class</th>
                  <th scope="col" className="py-2.5 px-3 border-r border-zinc-200">English</th>
                  <th scope="col" className="py-2.5 px-3 border-r border-zinc-200">Hindi</th>
                  <th scope="col" className="py-2.5 px-3 border-r border-zinc-200">Urdu</th>
                  <th scope="col" className="py-2.5 px-3 border-r border-zinc-200">Gujarati</th>
                  <th scope="col" className="py-2.5 px-3 border-r border-zinc-200">Bengali</th>
                  <th scope="col" className="py-2.5 px-3">Tamil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 font-medium">
                {visibleRows.map((row) => (
                  <tr key={row.key} className="hover:bg-zinc-50/60">
                    <td className="py-2.5 px-4 text-left font-bold text-zinc-900 border-r border-zinc-200">
                      {row.classLabel}
                    </td>

                    {/* English (Available for all classes) */}
                    <td className="py-2.5 px-3 border-r border-zinc-200">
                      {renderDownloadCell(row.key, "english", true)}
                    </td>

                    {/* Hindi */}
                    <td className="py-2.5 px-3 border-r border-zinc-200">
                      {renderDownloadCell(row.key, "hindi", row.supportsSchoolMediums)}
                    </td>

                    {/* Urdu */}
                    <td className="py-2.5 px-3 border-r border-zinc-200">
                      {renderDownloadCell(row.key, "urdu", row.supportsSchoolMediums)}
                    </td>

                    {/* Gujarati */}
                    <td className="py-2.5 px-3 border-r border-zinc-200">
                      {renderDownloadCell(row.key, "gujarati", row.supportsSchoolMediums)}
                    </td>

                    {/* Bengali */}
                    <td className="py-2.5 px-3 border-r border-zinc-200">
                      {renderDownloadCell(row.key, "bengali", row.supportsSchoolMediums)}
                    </td>

                    {/* Tamil */}
                    <td className="py-2.5 px-3">
                      {renderDownloadCell(row.key, "tamil", row.supportsSchoolMediums)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
