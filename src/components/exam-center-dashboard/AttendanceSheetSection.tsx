import React from "react";
import SectionCard from "./SectionCard";
import { AllocationRow, ATTENDANCE_FORMAT_SHEET_URL } from "./dashboardData";

interface AttendanceSheetSectionProps {
  onOpenAttendanceSheet?: (classLabel: string) => void;
  allocations?: AllocationRow[];
}

export default function AttendanceSheetSection({
  onOpenAttendanceSheet,
  allocations,
}: AttendanceSheetSectionProps) {
  const classes = [
    { label: "Class 8th", value: "8" },
    { label: "Class 9th", value: "9" },
    { label: "Class 10th", value: "10" },
    { label: "Junior / Intermediate Colleges", value: "Junior / Intermediate Colleges" },
    { label: "Senior / Degree Colleges", value: "Senior / Degree Colleges" },
  ];

  const isClassActive = (val: string) => {
    if (!allocations || allocations.length === 0) return false;
    const match = allocations.find((r) => {
      const label = String(r.classLabel || "").trim().toLowerCase();
      if (val === "8") return label === "8" || label === "8th";
      if (val === "9") return label === "9" || label === "9th";
      if (val === "10") return label === "10" || label === "10th";
      if (val === "Junior / Intermediate Colleges") return label.includes("junior") || label.includes("intermediate") || label.includes("xi") || label.includes("xii") || label.includes("jr");
      if (val === "Senior / Degree Colleges") return label.includes("degree") || label.includes("senior") || label.includes("college") || label.includes("sr");
      return label === val.toLowerCase();
    });
    return match ? Number(match.total) > 0 : false;
  };

  const activeClasses = classes.filter((cls) => isClassActive(cls.value));

  return (
    <SectionCard id="attendance-sheet" title="ATTENDANCE SHEET">
      <div className="p-5 sm:p-6 text-xs sm:text-sm text-zinc-800 space-y-4 leading-relaxed">
        {/* Header Intro */}
        <div>
          <h4 className="text-sm sm:text-base font-bold text-zinc-900">
            Important Instructions for Exam Centre Attendance
          </h4>
          <p className="text-xs sm:text-sm text-zinc-600 font-medium mt-0.5">
            All Exam Centres must complete <strong>BOTH</strong> the Offline and Online Attendance.
          </p>
        </div>

        {/* 1. Offline Attendance (Card 1 - Occupies Full Width) */}
        <div className="p-4 sm:p-5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
          <h5 className="text-xs sm:text-sm font-bold text-zinc-900 flex items-center gap-2">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#3D0C13] text-white text-[11px] font-bold">1</span>
            <span>Offline Attendance (Printed Copy)</span>
          </h5>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-zinc-700 leading-relaxed pl-1">
            <li>The attendance sheet will be available on the Exam Centre Dashboard 24 hours before the examination.</li>
            <li>Download and print the attendance sheet at least 1 hour before the examination.</li>
            <li>Submit the completed hard copy of the attendance sheet along with the OMR bundle after the examination.</li>
          </ul>

          <div className="pt-2">
            <a
              href={ATTENDANCE_FORMAT_SHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-[#3D0C13] hover:bg-[#2B080D] text-white shadow-2xs transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.5V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span>Download Attendance Sheet</span>
            </a>
          </div>
        </div>

        {/* 2. Online Attendance (Card 2 - Occupies Full Width Below Card 1) */}
        <div className="p-4 sm:p-5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
          <h5 className="text-xs sm:text-sm font-bold text-zinc-900 flex items-center gap-2">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#3D0C13] text-white text-[11px] font-bold">2</span>
            <span>Online Attendance</span>
          </h5>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-zinc-700 leading-relaxed pl-1">
            <li>The online attendance facility will be available 30 minutes after the examination starts.</li>
            <li>Complete and submit the online attendance by <strong>2:30 PM</strong> on the examination day.</li>
            <li>The online attendance facility will close after 2:30 PM. Attendance submitted after the deadline will not be accepted.</li>
          </ul>

          {/* Class Buttons */}
          <div className="pt-2">
            <div className="flex flex-wrap items-center gap-2.5">
              {activeClasses.length > 0 ? (
                activeClasses.map((cls) => (
                  <button
                    key={cls.value}
                    type="button"
                    onClick={() => onOpenAttendanceSheet && onOpenAttendanceSheet(cls.value)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-[#3D0C13] hover:bg-[#2B080D] text-white shadow-2xs transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4 text-rose-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
                    </svg>
                    <span>{cls.label}</span>
                  </button>
                ))
              ) : (
                <div className="rounded-lg bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-zinc-500 italic">
                  No students currently allocated to this centre for attendance marking.
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-zinc-500 font-medium pt-2 border-t border-zinc-200/80">
            <strong className="text-zinc-700">Note:</strong> Registered student records become active for attendance after Hall Tickets generation.
          </p>
        </div>

        {/* Warning / Important Note Callout */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50/90 border border-amber-200/80 text-amber-950 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-amber-900">
            <span className="text-base">⚠️</span>
            <span>Important Note</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-xs text-amber-900/90 leading-relaxed pl-1 font-medium">
            <li>Both Offline and Online Attendance are compulsory.</li>
            <li>If either attendance is missing, the Exam Centre&apos;s OMR bundle will not be considered for evaluation.</li>
          </ul>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-zinc-800">
          Please ensure that both attendance requirements are completed within the given time limits.
        </p>
      </div>
    </SectionCard>
  );
}
