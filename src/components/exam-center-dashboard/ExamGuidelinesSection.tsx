"use client";

import React, { useState, useEffect, useRef } from "react";
import SectionCard from "./SectionCard";
import {
  EXAM_CENTRE_INSTRUCTION_URL,
  INVIGILATOR_INSTRUCTION_URL,
  STUDENTS_INSTRUCTION_URL,
} from "./dashboardData";

export default function ExamGuidelinesSection() {
  const [centreInstructionUrl, setCentreInstructionUrl] = useState<string>(EXAM_CENTRE_INSTRUCTION_URL);
  const [studentInstructionUrl, setStudentInstructionUrl] = useState<string>(STUDENTS_INSTRUCTION_URL);
  const [invigilatorInstructionUrl, setInvigilatorInstructionUrl] = useState<string>(INVIGILATOR_INSTRUCTION_URL);
  const [orientationVideoUrl, setOrientationVideoUrl] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleWatchVideoClick = () => {
    if (orientationVideoUrl && orientationVideoUrl.trim().length > 0) {
      window.open(orientationVideoUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setToastMessage("Orientation Video will be available soon");
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  useEffect(() => {
    let isMounted = true;
    async function fetchDynamicLinks() {
      try {
        const res = await fetch("/api/exam-center/global-config", { cache: "no-store" });
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && isMounted) {
          const map: Record<string, string> = {};
          json.data.forEach((item: { ConfigKey: string; ConfigValue: string }) => {
            map[item.ConfigKey] = item.ConfigValue;
          });

          if (map["EXAM_CENTRE_INSTRUCTION_URL"]) setCentreInstructionUrl(map["EXAM_CENTRE_INSTRUCTION_URL"]);
          if (map["STUDENT_INSTRUCTION_URL"]) setStudentInstructionUrl(map["STUDENT_INSTRUCTION_URL"]);
          if (map["INVIGILATOR_INSTRUCTION_URL"]) setInvigilatorInstructionUrl(map["INVIGILATOR_INSTRUCTION_URL"]);
          if (map["ORIENTATION_VIDEO_URL"] !== undefined) setOrientationVideoUrl(map["ORIENTATION_VIDEO_URL"].trim());
        }
      } catch {
        // Fall back gracefully to defaults
      }
    }


    fetchDynamicLinks();
    return () => {
      isMounted = false;
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  return (
    <SectionCard id="exam-guidelines" title="EXAM GUIDELINES">
      <div className="p-5 sm:p-6 space-y-3 text-xs sm:text-sm font-semibold text-zinc-900">
        
        {/* In-Card Amber Notice Banner */}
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

        {/* 1. Exam Centre Instruction */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-1.5 border-b border-zinc-100">
          <span>Exam Centre Instruction</span>
          <a
            href={centreInstructionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
          >
            <span>Click Here</span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </a>
        </div>

        {/* 2. Students Instruction */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-1.5 border-b border-zinc-100">
          <span>Students Instruction</span>
          <a
            href={studentInstructionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
          >
            <span>Click Here</span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </a>
        </div>

        {/* 3. Orientation Video */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-1.5 border-b border-zinc-100">
          <span>Orientation Video</span>
          <button
            type="button"
            onClick={handleWatchVideoClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
            <span>Watch Video</span>
          </button>
        </div>

        {/* 4. Invigilator Instruction */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-1.5">
          <span>Invigilator Instruction</span>
          <a
            href={invigilatorInstructionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
          >
            <span>Click Here</span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </a>
        </div>
      </div>
    </SectionCard>
  );
}