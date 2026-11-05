"use client";

import React, { useState, useEffect, useMemo } from "react";
import { generateAttendanceExcel } from "@/lib/excel/generateAttendanceExcel";

interface CentreProfile {
  id: number;
  examCentreId: string;
  examCentreCode: string;
  centreName: string;
  institutionName: string;
  address: string;
  pincode: string;
  capacity: number;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  googleMapLink?: string;
  status: string;
}

interface OmrTrackingData {
  examCentreCode: string;
  hoDispatched: boolean;
  hoDispatchDate: string | null;
  hoDispatchedCount: number | null;
  hoSpocName: string;
  hoVendorName: string;
  hoTrackingNumber: string;
  hoRemark: string;
  centreReceived: boolean;
  centreReceivedDate: string | null;
  centreReceivedSpocName: string;
  centreReceivedRemark: string;
  centreDispatched: boolean;
  centreDispatchDate: string | null;
  centreDispatchedCount: number | null;
  centreSpocName: string;
  centreVendorName: string;
  centreTrackingNumber: string;
  centreRemark: string;
  hoReceived: boolean;
  hoReceivedDate: string | null;
  hoReceivedCount: number | null;
  hoReceivedSpocName: string;
  hoReceivedRemark: string;
  updatedAt?: string;
}

interface AdminExamCentreOperationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  centreCode: string;
  onSuccessRefresh?: () => void;
}

export default function AdminExamCentreOperationsModal({
  isOpen,
  onClose,
  centreCode,
  onSuccessRefresh,
}: AdminExamCentreOperationsModalProps) {
  const [profile, setProfile] = useState<CentreProfile | null>(null);
  const [tracking, setTracking] = useState<OmrTrackingData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"ho_dispatch" | "centre_return" | "ho_receipt" | "attendance">("ho_dispatch");

  // Stage 1 Admin Edit State
  const [hoDispatched, setHoDispatched] = useState<boolean>(false);
  const [hoDispatchDate, setHoDispatchDate] = useState<string>("");
  const [hoDispatchedCount, setHoDispatchedCount] = useState<string | number>("");
  const [hoSpocName, setHoSpocName] = useState<string>("");
  const [hoVendorName, setHoVendorName] = useState<string>("");
  const [hoTrackingNumber, setHoTrackingNumber] = useState<string>("");
  const [hoRemark, setHoRemark] = useState<string>("");
  const [isSavingStage1, setIsSavingStage1] = useState<boolean>(false);
  const [stage1Msg, setStage1Msg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [stage1Attempted, setStage1Attempted] = useState<boolean>(false);

  // Stage 2 Admin Edit State (HO Receipt)
  const [hoReceived, setHoReceived] = useState<boolean>(false);
  const [hoReceivedDate, setHoReceivedDate] = useState<string>("");
  const [hoReceivedCount, setHoReceivedCount] = useState<string | number>("");
  const [hoReceivedSpocName, setHoReceivedSpocName] = useState<string>("");
  const [hoReceivedRemark, setHoReceivedRemark] = useState<string>("");
  const [isSavingStage2, setIsSavingStage2] = useState<boolean>(false);
  const [stage2Msg, setStage2Msg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [stage2Attempted, setStage2Attempted] = useState<boolean>(false);

  // Attendance Excel generation state
  const [isGeneratingExcel, setIsGeneratingExcel] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen || !centreCode) return;

    let isMounted = true;
    async function fetchCentreOps() {
      setLoading(true);
      setStage1Msg(null);
      setStage2Msg(null);
      setStage1Attempted(false);
      setStage2Attempted(false);
      try {
        const res = await fetch(`/api/admin/exam-centres/${encodeURIComponent(centreCode)}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (json.success && json.data && isMounted) {
          const { profile: p, tracking: t } = json.data;
          setProfile(p);
          setTracking(t);

          // Populate Stage 1
          setHoDispatched(!!t.hoDispatched);
          setHoDispatchDate(t.hoDispatchDate || "");
          setHoDispatchedCount(t.hoDispatchedCount !== null && t.hoDispatchedCount !== undefined ? t.hoDispatchedCount : "");
          setHoSpocName(t.hoSpocName || "");
          setHoVendorName(t.hoVendorName || "");
          setHoTrackingNumber(t.hoTrackingNumber || "");
          setHoRemark(t.hoRemark || "");

          // Populate Stage 2
          setHoReceived(!!t.hoReceived);
          setHoReceivedDate(t.hoReceivedDate || "");
          setHoReceivedCount(t.hoReceivedCount !== null && t.hoReceivedCount !== undefined ? t.hoReceivedCount : "");
          setHoReceivedSpocName(t.hoReceivedSpocName || "");
          setHoReceivedRemark(t.hoReceivedRemark || "");
        }
      } catch (err) {
        console.error("Failed to load centre operations:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchCentreOps();
    return () => {
      isMounted = false;
    };
  }, [isOpen, centreCode]);

  if (!isOpen) return null;

  // Save Stage 1 (Head Office Dispatch)
  const handleSaveStage1 = async () => {
    setStage1Attempted(true);
    setStage1Msg(null);

    // Frontend validation: if OMR Dispatched is checked, all fields are mandatory
    if (hoDispatched) {
      if (!hoDispatchDate || !hoDispatchDate.trim()) {
        setStage1Msg({ type: "error", text: "Dispatch Date is required." });
        return;
      }
      if (hoDispatchedCount === "" || isNaN(Number(hoDispatchedCount)) || Number(hoDispatchedCount) <= 0) {
        setStage1Msg({ type: "error", text: "Total OMR Sheets Dispatched must be a valid number greater than 0." });
        return;
      }
      if (!hoSpocName.trim()) {
        setStage1Msg({ type: "error", text: "HO SPOC Person Name is required." });
        return;
      }
      if (!hoVendorName.trim()) {
        setStage1Msg({ type: "error", text: "Courier / Vendor Name is required." });
        return;
      }
      if (!hoTrackingNumber.trim()) {
        setStage1Msg({ type: "error", text: "Tracking / Consignment No. is required." });
        return;
      }
      if (!hoRemark.trim()) {
        setStage1Msg({ type: "error", text: "Dispatch Remarks are required." });
        return;
      }
    }

    setIsSavingStage1(true);
    try {
      const res = await fetch(`/api/admin/exam-centres/${encodeURIComponent(centreCode)}/ho-dispatch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hoDispatched,
          hoDispatchDate: hoDispatchDate || null,
          hoDispatchedCount: hoDispatchedCount !== "" ? Number(hoDispatchedCount) : null,
          hoSpocName,
          hoVendorName,
          hoTrackingNumber,
          hoRemark,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setStage1Msg({ type: "success", text: "Head Office dispatch saved successfully!" });
        setTracking(json.data);
        if (onSuccessRefresh) onSuccessRefresh();
      } else {
        setStage1Msg({ type: "error", text: json.message || "Failed to save dispatch details." });
      }
    } catch {
      setStage1Msg({ type: "error", text: "Network error while saving dispatch." });
    } finally {
      setIsSavingStage1(false);
    }
  };

  // Save Stage 2 (Head Office Receipt)
  const handleSaveStage2 = async () => {
    setStage2Attempted(true);
    setStage2Msg(null);

    // Frontend validation: if OMR Received is checked, all fields are mandatory
    if (hoReceived) {
      if (!hoReceivedDate || !hoReceivedDate.trim()) {
        setStage2Msg({ type: "error", text: "HO Received Date is required." });
        return;
      }
      if (hoReceivedCount === "" || isNaN(Number(hoReceivedCount)) || Number(hoReceivedCount) < 0) {
        setStage2Msg({ type: "error", text: "Total Verified OMR Sheets Received is required (must be 0 or more)." });
        return;
      }
      if (!hoReceivedSpocName.trim()) {
        setStage2Msg({ type: "error", text: "HO Receiving Officer Name is required." });
        return;
      }
      if (!hoReceivedRemark.trim()) {
        setStage2Msg({ type: "error", text: "Verification & Audit Remarks are required." });
        return;
      }
    }

    setIsSavingStage2(true);
    try {
      const res = await fetch(`/api/admin/exam-centres/${encodeURIComponent(centreCode)}/ho-receipt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hoReceived,
          hoReceivedDate: hoReceivedDate || null,
          hoReceivedCount: hoReceivedCount !== "" ? Number(hoReceivedCount) : null,
          hoReceivedSpocName,
          hoReceivedRemark,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setStage2Msg({ type: "success", text: "Head Office return receipt confirmed successfully!" });
        setTracking(json.data);
        if (onSuccessRefresh) onSuccessRefresh();
      } else {
        setStage2Msg({ type: "error", text: json.message || "Failed to save receipt confirmation." });
      }
    } catch {
      setStage2Msg({ type: "error", text: "Network error while saving receipt." });
    } finally {
      setIsSavingStage2(false);
    }
  };

  // Download Attendance Excel
  const handleDownloadAttendanceExcel = async () => {
    setIsGeneratingExcel(true);
    try {
      const res = await fetch(`/api/admin/exam-centres/${encodeURIComponent(centreCode)}/attendance-records`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (json.success && json.data) {
        const students = json.data.students || [];
        if (students.length === 0) {
          alert("No attendance records or registered candidates found for this Exam Centre yet.");
          return;
        }
        await generateAttendanceExcel({
          centre: {
            centreCode: json.data.centre?.centreCode || profile?.examCentreCode || centreCode,
            centreName: json.data.centre?.centreName || profile?.centreName || "Exam Centre",
            institutionName: json.data.centre?.institutionName || profile?.institutionName || "",
            address: json.data.centre?.address || profile?.address || "",
            pincode: json.data.centre?.pincode || profile?.pincode || "",
            capacity: json.data.centre?.capacity ?? profile?.capacity ?? students.length,
            contactPerson: json.data.centre?.contactPerson || profile?.contactPerson || "",
            contactPhone: json.data.centre?.contactPhone || profile?.contactPhone || "",
            contactEmail: json.data.centre?.contactEmail || profile?.contactEmail || "",
          },
          summary: json.data.summary || {
            totalAllotted: students.length,
            presentCount: students.filter((s: { attendanceStatus: string }) => s.attendanceStatus === "PRESENT").length,
            absentCount: students.filter((s: { attendanceStatus: string }) => s.attendanceStatus === "ABSENT").length,
            notMarkedCount: students.filter((s: { attendanceStatus: string }) => s.attendanceStatus === "NOT MARKED").length,
            turnoutPercentage: `${((students.filter((s: { attendanceStatus: string }) => s.attendanceStatus === "PRESENT").length / (students.length || 1)) * 100).toFixed(1)}%`,
          },
          students,
        });
      } else {
        alert("Failed to load attendance records for Excel export.");
      }
    } catch {
      alert("Network error while generating attendance Excel.");
    } finally {
      setIsGeneratingExcel(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 font-sans antialiased">
      <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl border border-zinc-200 flex flex-col overflow-hidden text-zinc-900 font-sans">
        
        {/* Modal Top Header */}
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#610D17] text-white tracking-wide">
                ADMIN OPERATIONS
              </span>
              <span className="text-xs font-mono font-bold text-zinc-500">
                {centreCode}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-zinc-900 mt-1">
              {profile?.centreName || "Loading Centre..."}
            </h3>
            <p className="text-xs text-zinc-500">
              {profile?.institutionName ? `${profile.institutionName} • ` : ""}
              Capacity: <span className="font-semibold text-zinc-700">{profile?.capacity || 0}</span> students
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer text-xl font-bold leading-none"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-zinc-200 px-5 bg-white gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab("ho_dispatch")}
            className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "ho_dispatch"
                ? "border-[#610D17] text-[#610D17]"
                : "border-transparent text-zinc-500 hover:text-zinc-800"
            }`}
          >
            1. OMR Dispatch to Centre
          </button>
          <button
            onClick={() => setActiveTab("centre_return")}
            className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "centre_return"
                ? "border-[#610D17] text-[#610D17]"
                : "border-transparent text-zinc-500 hover:text-zinc-800"
            }`}
          >
            2. Centre Delivery & Return
          </button>
          <button
            onClick={() => setActiveTab("ho_receipt")}
            className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "ho_receipt"
                ? "border-[#610D17] text-[#610D17]"
                : "border-transparent text-zinc-500 hover:text-zinc-800"
            }`}
          >
            3. Return Received at HO
          </button>
          <button
            onClick={() => setActiveTab("attendance")}
            className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "attendance"
                ? "border-[#610D17] text-[#610D17]"
                : "border-transparent text-zinc-500 hover:text-zinc-800"
            }`}
          >
            4. Attendance Sheet
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {loading ? (
            <div className="py-16 text-center">
              <div className="inline-block w-8 h-8 border-3 border-[#610D17] border-t-transparent rounded-full animate-spin mb-2" />
              <p className="text-xs text-zinc-500">Fetching live centre operations...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: Head Office Dispatch (Stage 1 Edit) */}
              {activeTab === "ho_dispatch" && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-800">
                    <strong>Admin Notice:</strong> The values saved here are directly reflected on the Exam Centre&apos;s Dashboard under <em>&ldquo;OMR Dispatched from AMP Head Office&rdquo;</em>.
                  </div>

                  {stage1Msg && (
                    <div
                      className={`p-3 rounded-lg text-xs font-semibold ${
                        stage1Msg.type === "success"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-rose-50 text-rose-800 border border-rose-200"
                      }`}
                    >
                      {stage1Msg.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-zinc-50/60 p-4 rounded-xl border border-zinc-200">
                    {/* Dispatched Checkbox */}
                    <div className="flex items-center gap-3 sm:pt-6">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hoDispatched}
                          onChange={(e) => setHoDispatched(e.target.checked)}
                          className="w-4 h-4 rounded border-zinc-300 text-[#610D17] focus:ring-[#610D17]"
                        />
                        <span className="text-xs sm:text-sm font-bold text-zinc-800">
                          OMR Dispatched by HO
                        </span>
                      </label>
                    </div>

                    {/* Dispatch Date */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Dispatch Date {hoDispatched && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="date"
                        value={hoDispatchDate}
                        onChange={(e) => setHoDispatchDate(e.target.value)}
                        disabled={!hoDispatched}
                        required={hoDispatched}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoDispatched && stage1Attempted && !hoDispatchDate.trim()
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>

                    {/* Total OMR Sheets Dispatched */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Total OMR Sheets Dispatched {hoDispatched && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="number"
                        min={1}
                        placeholder="e.g. 200"
                        value={hoDispatchedCount}
                        onChange={(e) => setHoDispatchedCount(e.target.value)}
                        disabled={!hoDispatched}
                        required={hoDispatched}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoDispatched && stage1Attempted && (hoDispatchedCount === "" || isNaN(Number(hoDispatchedCount)) || Number(hoDispatchedCount) <= 0)
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>

                    {/* SPOC Name */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        HO SPOC Person Name {hoDispatched && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="text"
                        placeholder="Enter HO Dispatch Officer Name"
                        value={hoSpocName}
                        onChange={(e) => setHoSpocName(e.target.value)}
                        disabled={!hoDispatched}
                        required={hoDispatched}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoDispatched && stage1Attempted && !hoSpocName.trim()
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>

                    {/* Vendor Name */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Courier / Vendor Name {hoDispatched && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. India Post, DTDC, Blue Dart, By Hand"
                        value={hoVendorName}
                        onChange={(e) => setHoVendorName(e.target.value)}
                        disabled={!hoDispatched}
                        required={hoDispatched}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoDispatched && stage1Attempted && !hoVendorName.trim()
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>

                    {/* Tracking AWB */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Tracking / Consignment No. {hoDispatched && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. AWB123456789 / Docket No."
                        value={hoTrackingNumber}
                        onChange={(e) => setHoTrackingNumber(e.target.value)}
                        disabled={!hoDispatched}
                        required={hoDispatched}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoDispatched && stage1Attempted && !hoTrackingNumber.trim()
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>

                    {/* Remarks */}
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Dispatch Remarks {hoDispatched && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Sealed box with 200 OMR sheets dispatched"
                        value={hoRemark}
                        onChange={(e) => setHoRemark(e.target.value)}
                        disabled={!hoDispatched}
                        required={hoDispatched}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoDispatched && stage1Attempted && !hoRemark.trim()
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={handleSaveStage1}
                      disabled={isSavingStage1}
                      className="px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold bg-[#610D17] hover:bg-[#4a0a11] text-white shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSavingStage1 ? "Saving HO Dispatch..." : "Save HO Dispatch Details"}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: Centre Receipt & Return Audit */}
              {activeTab === "centre_return" && (
                <div className="space-y-5">
                  {/* Centre Receipt Box */}
                  <div className="bg-zinc-50/70 p-4 rounded-xl border border-zinc-200">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3 flex items-center gap-2">
                      <span>1. Centre Physical Receipt Status</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tracking?.centreReceived
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-zinc-200 text-zinc-600"
                        }`}
                      >
                        {tracking?.centreReceived ? "CONFIRMED RECEIVED" : "PENDING RECEIPT"}
                      </span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-zinc-500 block">Received Date:</span>
                        <span className="font-semibold text-zinc-800">
                          {tracking?.centreReceivedDate || "Not confirmed yet"}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">Centre SPOC Name:</span>
                        <span className="font-semibold text-zinc-800">
                          {tracking?.centreReceivedSpocName || "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">Centre Remark:</span>
                        <span className="font-semibold text-zinc-800">
                          {tracking?.centreReceivedRemark || "-"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Centre Return Dispatch Box */}
                  <div className="bg-zinc-50/70 p-4 rounded-xl border border-zinc-200">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-3 flex items-center gap-2">
                      <span>2. Centre Outbound Return Shipment</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tracking?.centreDispatched
                            ? "bg-blue-100 text-blue-800"
                            : "bg-zinc-200 text-zinc-600"
                        }`}
                      >
                        {tracking?.centreDispatched ? "DISPATCHED TO HO" : "NOT DISPATCHED YET"}
                      </span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-zinc-500 block">Return Date:</span>
                        <span className="font-semibold text-zinc-800">
                          {tracking?.centreDispatchDate || "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">Reported Return Count:</span>
                        <span className="font-semibold text-zinc-800">
                          {tracking?.centreDispatchedCount !== null ? tracking?.centreDispatchedCount : "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">Courier / Vendor:</span>
                        <span className="font-semibold text-zinc-800">
                          {tracking?.centreVendorName || "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">Tracking / AWB No:</span>
                        <span className="font-mono font-bold text-zinc-800">
                          {tracking?.centreTrackingNumber || "-"}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-zinc-500 block">Return Notes / Remark:</span>
                        <span className="font-semibold text-zinc-800">
                          {tracking?.centreRemark || "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Head Office Return Receipt (Stage 2 Edit) */}
              {activeTab === "ho_receipt" && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl text-xs text-blue-800">
                    <strong>Admin Action:</strong> Confirm physical arrival and count of used/unused OMR bundles at AMP Head Office.
                  </div>

                  {stage2Msg && (
                    <div
                      className={`p-3 rounded-lg text-xs font-semibold ${
                        stage2Msg.type === "success"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-rose-50 text-rose-800 border border-rose-200"
                      }`}
                    >
                      {stage2Msg.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-zinc-50/60 p-4 rounded-xl border border-zinc-200">
                    {/* HO Received Checkbox */}
                    <div className="flex items-center gap-3 sm:pt-6">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hoReceived}
                          onChange={(e) => setHoReceived(e.target.checked)}
                          className="w-4 h-4 rounded border-zinc-300 text-[#610D17] focus:ring-[#610D17]"
                        />
                        <span className="text-xs sm:text-sm font-bold text-zinc-800">
                          OMR Received at Head Office
                        </span>
                      </label>
                    </div>

                    {/* Received Date */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        HO Received Date {hoReceived && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="date"
                        value={hoReceivedDate}
                        onChange={(e) => setHoReceivedDate(e.target.value)}
                        disabled={!hoReceived}
                        required={hoReceived}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoReceived && stage2Attempted && !hoReceivedDate.trim()
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>

                    {/* Total Verified OMR Sheets Received */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Total Verified OMR Sheets Received {hoReceived && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="number"
                        min={0}
                        placeholder="e.g. 200"
                        value={hoReceivedCount}
                        onChange={(e) => setHoReceivedCount(e.target.value)}
                        disabled={!hoReceived}
                        required={hoReceived}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoReceived && stage2Attempted && (hoReceivedCount === "" || isNaN(Number(hoReceivedCount)) || Number(hoReceivedCount) < 0)
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>

                    {/* HO Receiving Officer */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        HO Receiving Officer Name {hoReceived && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="text"
                        placeholder="Enter HO Receiving Officer Name"
                        value={hoReceivedSpocName}
                        onChange={(e) => setHoReceivedSpocName(e.target.value)}
                        disabled={!hoReceived}
                        required={hoReceived}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoReceived && stage2Attempted && !hoReceivedSpocName.trim()
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>

                    {/* HO Verification Remarks */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Verification &amp; Audit Remarks {hoReceived && <span className="text-rose-500 font-bold">*</span>}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Bundle verified, 36 OMR sheets received intact"
                        value={hoReceivedRemark}
                        onChange={(e) => setHoReceivedRemark(e.target.value)}
                        disabled={!hoReceived}
                        required={hoReceived}
                        className={`w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 text-zinc-900 placeholder:text-zinc-400 disabled:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-500 transition-colors ${
                          hoReceived && stage2Attempted && !hoReceivedRemark.trim()
                            ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                            : "border-zinc-300 focus:ring-[#610D17]"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={handleSaveStage2}
                      disabled={isSavingStage2}
                      className="px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold bg-[#610D17] hover:bg-[#4a0a11] text-white shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSavingStage2 ? "Saving HO Receipt..." : "Confirm & Save HO Receipt"}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: Attendance Sheet Excel */}
              {activeTab === "attendance" && (
                <div className="space-y-4">
                  <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900">
                          Attendance Records Excel Sheet (.xlsx)
                        </h4>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Download the official single-sheet attendance audit report including live present / absent status marked by the centre.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadAttendanceExcel}
                      disabled={isGeneratingExcel}
                      className="px-4 py-2.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap flex items-center gap-2 self-start sm:self-auto"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      {isGeneratingExcel ? "Generating Excel..." : "Download Attendance Excel (.xlsx)"}
                    </button>
                  </div>

                  {/* Summary Profile Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-zinc-200 text-xs">
                    <div>
                      <span className="text-zinc-500 block">SPOC Person:</span>
                      <span className="font-semibold text-zinc-800">{profile?.contactPerson || "-"}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Contact Phone:</span>
                      <span className="font-semibold text-zinc-800">{profile?.contactPhone || "-"}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Email:</span>
                      <span className="font-semibold text-zinc-800 truncate block">{profile?.contactEmail || "-"}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Pincode:</span>
                      <span className="font-semibold text-zinc-800">{profile?.pincode || "-"}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-zinc-200 flex justify-end bg-zinc-50/50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-zinc-200 hover:bg-zinc-300 text-zinc-700 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
