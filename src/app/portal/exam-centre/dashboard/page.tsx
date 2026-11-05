"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import {
  CentreData,
  CentreDetailsSection,
  ObserverDetailsSection,
  ExamGuidelinesSection,
  StudentAllocationSection,
  QuestionPapersSection,
  OmrSheetSection,
  SeatingArrangementSection,
  AttendanceSheetSection,
  AmpOfficeAddressSection,
  AttendanceSummaryModal,
  WebAttendanceSheetModal,
} from "@/components/exam-center-dashboard";

export default function ExamCentreDashboardPage() {
  const router = useRouter();
  const [centre, setCentre] = useState<CentreData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [isWebAttendanceOpen, setIsWebAttendanceOpen] = useState(false);
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState("8");

  useEffect(() => {
    let isMounted = true;

    async function loadCentreDashboard() {
      try {
        // Read logged-in session from localStorage
        let targetCode: string | null = null;
        if (typeof window !== "undefined") {
          try {
            const stored = localStorage.getItem("amp_exam_centre_session");
            if (stored) {
              const parsed = JSON.parse(stored);
              targetCode = parsed.id ? String(parsed.id) : (parsed.centreCode || null);
            }
          } catch {
            // Ignore parse errors
          }
        }

        // If not logged in, redirect to login page
        if (!targetCode) {
          router.replace("/portal/login?portal=exam-centre");
          return;
        }

        // Fetch live database dashboard data strictly for this logged-in exam centre
        const response = await apiClient.get<{
          statusCode: number;
          data: CentreData;
          message: string;
        }>(API_ENDPOINTS.EXAM_CENTER.DASHBOARD, {
          params: { centreCode: targetCode },
        });

        if (isMounted) {
          if (response?.data) {
            setCentre(response.data);

            // Sync top bar with loaded centre name and contact person
            if (typeof window !== "undefined") {
              window.dispatchEvent(
                new CustomEvent("amp-centre-updated", {
                  detail: {
                    centreCode: response.data.code,
                    centreName: response.data.name,
                    contactPerson: response.data.pocName,
                  },
                })
              );
            }
          } else {
            setErrorMessage("No details found for the logged-in Exam Centre.");
          }
        }
      } catch (err: unknown) {
        console.error("Failed to load exam centre dashboard from database:", err);
        if (isMounted) {
          setErrorMessage("Failed to load dashboard details from the database. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadCentreDashboard();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleOpenAttendanceSheet = (classLabel: string) => {
    setSelectedClassForAttendance(classLabel);
    setIsWebAttendanceOpen(true);
  };

  if (isLoading || !centre) {
    return (
      <div className="w-full max-w-5xl mx-auto space-y-6 pb-12">
        {errorMessage ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-semibold text-red-700 shadow-2xs">
            <p>{errorMessage}</p>
            <button
              onClick={() => router.push("/portal/login?portal=exam-centre")}
              className="mt-4 px-4 py-2 bg-[#A32A29] text-white text-xs font-semibold rounded-xl hover:bg-[#8B2322] transition-colors"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <div className="space-y-6 animate-pulse">
            {/* Skeleton for Centre Details Card */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs space-y-4">
              <div className="h-5 w-48 bg-zinc-200 rounded-md" />
              <div className="space-y-2.5">
                <div className="h-4 w-3/4 bg-zinc-100 rounded-md" />
                <div className="h-4 w-1/2 bg-zinc-100 rounded-md" />
                <div className="h-4 w-2/3 bg-zinc-100 rounded-md" />
                <div className="h-4 w-1/3 bg-zinc-100 rounded-md" />
              </div>
            </div>

            {/* Skeleton for Observers Card */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs space-y-4">
              <div className="h-5 w-56 bg-zinc-200 rounded-md" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-24 bg-zinc-100 rounded-xl" />
                <div className="h-24 bg-zinc-100 rounded-xl" />
              </div>
            </div>

            {/* Skeleton for Student Allocation Card */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs space-y-4">
              <div className="h-5 w-60 bg-zinc-200 rounded-md" />
              <div className="h-40 bg-zinc-100 rounded-xl" />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-12">
      {/* Centre Details Section */}
      <CentreDetailsSection centre={centre} />

      {/* Observer Details Section */}
      <ObserverDetailsSection observers={centre.observers || []} />

      {/* Exam Guidelines Section */}
      <ExamGuidelinesSection />

      {/* Student Allocation Details */}
      <StudentAllocationSection
        capacityAllocated={centre.capacityAllocated}
        capacityTotal={centre.capacityTotal}
        rows={centre.allocations}
      />

      {/* Question Papers Section */}
      <QuestionPapersSection allocations={centre.allocations} />

      {/* OMR Sheet Collection & Verification */}
      <OmrSheetSection capacityAllocated={centre.capacityAllocated} centreCode={centre.code} />

      {/* Seating Arrangement Section */}
      <SeatingArrangementSection />

      {/* Attendance Sheet & Digital Roster Section */}
      <AttendanceSheetSection
        onOpenAttendanceSheet={handleOpenAttendanceSheet}
        allocations={centre.allocations}
        centreCode={centre.code}
        centreName={centre.name}
      />

      {/* AMP Office Central Contact Section */}
      <AmpOfficeAddressSection
        centreCode={centre.code}
        capacityAllocated={centre.capacityAllocated}
      />

      {/* Attendance Summary Modal */}
      <AttendanceSummaryModal
        isOpen={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        centreCode={centre.code}
      />

      {/* Digital Web Attendance Modal */}
      <WebAttendanceSheetModal
        isOpen={isWebAttendanceOpen}
        onClose={() => setIsWebAttendanceOpen(false)}
        centreCode={centre.code}
        centreName={centre.name}
        initialClass={selectedClassForAttendance}
      />
    </div>
  );
}
