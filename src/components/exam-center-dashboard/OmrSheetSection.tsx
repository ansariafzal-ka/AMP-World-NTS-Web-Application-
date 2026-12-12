"use client";

import React, { useState, useEffect } from "react";
import SectionCard from "./SectionCard";
import { OMR_INSTRUCTIONS_URL } from "./dashboardData";

interface OmrSheetSectionProps {
  capacityAllocated: number;
  centreCode?: string;
}

export default function OmrSheetSection({
  capacityAllocated,
  centreCode,
}: OmrSheetSectionProps) {
  // 1. Admin OMR Dispatch Details (Provided by Admin - View Only on Exam Centre Dashboard)
  const [adminDispatched, setAdminDispatched] = useState<boolean>(false);
  const [adminDispatchDate, setAdminDispatchDate] = useState<string>("");
  const [adminSpocPersonName, setAdminSpocPersonName] = useState<string>("");
  const [adminVendorName, setAdminVendorName] = useState<string>("");
  const [adminTrackingNumber, setAdminTrackingNumber] = useState<string>("");
  const [adminRemark, setAdminRemark] = useState<string>("");
  const [adminTotalOmrSent, setAdminTotalOmrSent] = useState<string | number>("");

  // 2. Exam Centre OMR Received Details (Confirmed by Exam Centre)
  const [isReceived, setIsReceived] = useState<boolean>(false);
  const [receivedDate, setReceivedDate] = useState<string>("");
  const [spocPersonName, setSpocPersonName] = useState<string>("");
  const [remark, setRemark] = useState<string>("");

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sampleOmrUrl, setSampleOmrUrl] = useState<string>("");
  const [actualOmrUrl, setActualOmrUrl] = useState<string>("");
  const [howToUseOmrUrl, setHowToUseOmrUrl] = useState<string>(OMR_INSTRUCTIONS_URL);

  const showAvailableSoonMessage = (featureName: string) => {
    setToastMessage(`${featureName} will be available soon`);
    setTimeout(() => {
      setToastMessage((prev) => (prev === `${featureName} will be available soon` ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchGlobalConfig() {
      try {
        const res = await fetch("/api/exam-center/global-config", { cache: "no-store" });
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && isMounted) {
          const sampleItem = json.data.find((c: { ConfigKey: string; ConfigValue: string }) => c.ConfigKey === "SAMPLE_OMR_URL");
          if (sampleItem && sampleItem.ConfigValue) setSampleOmrUrl(sampleItem.ConfigValue.trim());

          const actualItem = json.data.find((c: { ConfigKey: string; ConfigValue: string }) => c.ConfigKey === "ACTUAL_OMR_URL");
          if (actualItem && actualItem.ConfigValue) setActualOmrUrl(actualItem.ConfigValue.trim());

          const howToUseItem = json.data.find((c: { ConfigKey: string; ConfigValue: string }) => c.ConfigKey === "HOW_TO_USE_OMR_URL");
          if (howToUseItem && howToUseItem.ConfigValue) setHowToUseOmrUrl(howToUseItem.ConfigValue.trim());
        }
      } catch {
        // Fall back gracefully
      }
    }
    fetchGlobalConfig();

    async function fetchDispatchStatus() {
      if (!centreCode) return;
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("amp_auth_token") : null;
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`/api/exam-center/omr-dispatch?centreCode=${encodeURIComponent(centreCode)}`, {
          headers,
          cache: "no-store",
        });

        if (res.ok) {
          const json = await res.json();
          const data = json.data || json;
          if (isMounted && data) {
            setAdminDispatched(!!(data.hoDispatched ?? data.adminDispatched ?? false));
            setAdminDispatchDate(data.hoDispatchDate || data.adminDispatchDate || "");
            setAdminSpocPersonName(data.hoSpocName || data.adminSpocPersonName || "");
            setAdminVendorName(data.hoVendorName || data.adminVendorName || "");
            setAdminTrackingNumber(data.hoTrackingNumber || data.adminTrackingNumber || "");
            setAdminRemark(data.hoRemark || data.adminRemark || "");
            setAdminTotalOmrSent(
              data.hoDispatchedCount ??
              data.hoTotalOmrSent ??
              data.totalOmrSent ??
              data.omrDispatchedCount ??
              data.totalDispatched ??
              ""
            );

            if (data.centreReceived !== undefined) {
              setIsReceived(!!data.centreReceived);
            } else if (data.isReceived !== undefined) {
              setIsReceived(!!data.isReceived);
            }
            if (data.centreReceivedDate || data.receivedDate) {
              setReceivedDate(data.centreReceivedDate || data.receivedDate || "");
            }
            if (data.centreReceivedSpocName || data.spocPersonName) {
              setSpocPersonName(data.centreReceivedSpocName || data.spocPersonName || "");
            }
            if (data.centreReceivedRemark || data.remark) {
              setRemark(data.centreReceivedRemark || data.remark || "");
            }
          }
        }
      } catch {
        // Fallback gracefully
      }
    }

    fetchDispatchStatus();

    return () => {
      isMounted = false;
    };
  }, [centreCode]);

  const handleSaveReceived = async () => {
    setSaveStatus("idle");
    setStatusMessage("");

    // Mandatory Validation
    if (!isReceived) {
      setSaveStatus("error");
      setStatusMessage("Please check 'OMR Received'.");
      return;
    }
    if (!receivedDate) {
      setSaveStatus("error");
      setStatusMessage("Received Date is mandatory.");
      return;
    }
    if (!spocPersonName.trim()) {
      setSaveStatus("error");
      setStatusMessage("SPOC Person Name is mandatory.");
      return;
    }
    if (!remark.trim()) {
      setSaveStatus("error");
      setStatusMessage("Remark is mandatory.");
      return;
    }

    setIsSaving(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("amp_auth_token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/exam-center/omr-dispatch", {
        method: "POST",
        headers,
        body: JSON.stringify({
          centreCode,
          isDispatched: isReceived,
          dispatchDate: receivedDate,
          isReceived,
          receivedDate,
          spocPersonName: spocPersonName.trim(),
          vendorName: "Hand Delivered / Courier",
          trackingNumber: "N/A",
          remark: remark.trim(),
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 4000);
      } else {
        setSaveStatus("error");
        setStatusMessage(json.message || "Failed to save OMR receipt details.");
      }
    } catch (err: unknown) {
      setSaveStatus("error");
      setStatusMessage(err instanceof Error ? err.message : "Error saving receipt details.");
    } finally {
      setIsSaving(false);
    }
  };

  const isAllReceivedFieldsFilled = Boolean(
    isReceived &&
    receivedDate &&
    spocPersonName.trim() &&
    remark.trim()
  );

  return (
    <SectionCard id="omr-sheet" title="OMR SHEET">
      <div className="p-5 sm:p-6 text-xs sm:text-sm text-zinc-800 space-y-4 leading-relaxed">
        <h3 className="text-base sm:text-lg font-bold text-zinc-900">
          Total number of OMR Sheet required :{" "}
          <span className="text-[#3D0C13] font-extrabold">{capacityAllocated}</span>
        </h3>

        <ol className="space-y-3 list-decimal list-inside text-zinc-700 font-medium">
          <li>
            OMR Sheet will be sent to any One Exam Centre in District Headquarter of your District/City between 23rd November to 19th December 2026.
          </li>
          <li>
            You will be notified when it is available to collect it from Central Exam Centre at District Head Quarter.
          </li>
          <li className="flex flex-wrap items-center gap-2 py-1">
            <span>Please see this image to understand how to use OMR Sheet (OMR Sample with Instructions):</span>
            {sampleOmrUrl ? (
              <a
                href={sampleOmrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                <span>Download Sample</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => showAvailableSoonMessage("OMR Sample")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                <span>Download Sample</span>
              </button>
            )}
          </li>
          <li className="flex flex-wrap items-center gap-2 py-1">
            <span>For any Extra Students, you will have to download this Actual OMR Sheet and do High Quality Printing on 100 GSM Paper:</span>
            {actualOmrUrl ? (
              <a
                href={actualOmrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                <span>Download OMR Sheet</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => showAvailableSoonMessage("Actual OMR Sheet")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                <span>Download OMR Sheet</span>
              </button>
            )}
          </li>
          <li className="flex flex-wrap items-center gap-2 py-1">
            <span>How to Use OMR Sheet:</span>
            <a
              href={howToUseOmrUrl || OMR_INSTRUCTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-[#3D0C13] hover:bg-[#2B080D] active:scale-95 text-white shadow-2xs transition-all cursor-pointer"
            >
              <span>Important Instructions</span>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </a>
          </li>
        </ol>

        {/* Feature Notice Banner */}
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


        {/* OMR Dispatched from AMP Head Office (View Only on Exam Centre Dashboard) */}
        <div className="mt-6 pt-5 border-t border-zinc-200">
          <div className="mb-3">
            <h4 className="text-sm sm:text-base font-bold text-zinc-900">
              OMR Dispatched from AMP Head Office
            </h4>
            <p className="text-xs text-zinc-500">
              OMR sheets dispatch information from Head Office (View Only).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-zinc-50/80 p-4 rounded-xl border border-zinc-200">
            {/* 1. Admin Checkbox */}
            <div className="flex items-center gap-3 sm:pt-6">
              <label className="relative flex items-center gap-2.5 cursor-not-allowed select-none">
                <input
                  type="checkbox"
                  checked={adminDispatched}
                  disabled
                  readOnly
                  className="w-4 h-4 rounded border-zinc-300 text-[#3D0C13] focus:ring-[#3D0C13] cursor-not-allowed opacity-90"
                />
                <span className="text-xs sm:text-sm font-bold text-zinc-800">
                  OMR Dispatched
                </span>
              </label>
            </div>

            {/* 2. Admin Dispatch Date */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Dispatch Date
              </label>
              <input
                type="text"
                value={adminDispatched && adminDispatchDate ? adminDispatchDate : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>

            {/* 3. Total OMR Sheets Dispatched (View Only) */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Total OMR Sheets Dispatched
              </label>
              <input
                type="text"
                value={adminDispatched && adminTotalOmrSent !== null && adminTotalOmrSent !== undefined && adminTotalOmrSent !== "" ? adminTotalOmrSent : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none font-semibold"
              />
            </div>

            {/* 4. Admin SPOC Person Name */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                SPOC Person Name
              </label>
              <input
                type="text"
                value={adminDispatched && adminSpocPersonName ? adminSpocPersonName : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>

            {/* 5. Admin Vendor Name */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Vendor Name
              </label>
              <input
                type="text"
                value={adminDispatched && adminVendorName ? adminVendorName : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>

            {/* 6. Admin Tracking Number */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Tracking Number
              </label>
              <input
                type="text"
                value={adminDispatched && adminTrackingNumber ? adminTrackingNumber : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none font-mono"
              />
            </div>

            {/* 7. Admin Remark (Full Width) */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Remark
              </label>
              <input
                type="text"
                value={adminDispatched && adminRemark ? adminRemark : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>
          </div>
        </div>

        {/* Exam Centre OMR Received Section */}
        <div className="mt-6 pt-5 border-t border-zinc-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <div className="flex items-center gap-2.5">
                <h4 className="text-sm sm:text-base font-bold text-zinc-900">
                  OMR Received
                </h4>
                {isAllReceivedFieldsFilled ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <svg className="w-3 h-3 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    <span>Confirmed</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#3D0C13]/10 text-[#3D0C13] border border-[#3D0C13]/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3D0C13] animate-pulse" />
                    <span>Action Required</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                Confirm the receipt of physical OMR sheets delivered to your Exam Centre.
              </p>
            </div>
            {saveStatus === "success" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 animate-fadeIn">
                <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                Receipt confirmed successfully
              </span>
            )}
            {saveStatus === "error" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 animate-fadeIn">
                {statusMessage || "Failed to save. Please fill all mandatory fields."}
              </span>
            )}
          </div>

          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4.5 rounded-xl border-2 transition-all ${
            isAllReceivedFieldsFilled
              ? "bg-emerald-50/20 border-emerald-300 shadow-2xs"
              : "bg-rose-50/50 border-rose-200 border-l-4 border-l-[#3D0C13] shadow-sm"
          }`}>
            {/* 1. Checkbox */}
            <div className="flex items-center gap-3 sm:pt-6">
              <label className="relative flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isReceived}
                  onChange={(e) => {
                    setIsReceived(e.target.checked);
                    if (!e.target.checked) {
                      setReceivedDate("");
                    }
                    setSaveStatus("idle");
                  }}
                  className="w-4 h-4 rounded border-zinc-300 text-[#3D0C13] focus:ring-[#3D0C13] cursor-pointer"
                />
                <span className="text-xs sm:text-sm font-bold text-zinc-800">
                  OMR Received <span className="text-rose-600">*</span>
                </span>
              </label>
            </div>

            {/* 2. Received Date */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Received Date <span className="text-rose-600">*</span>
              </label>
              <input
                type="date"
                value={receivedDate}
                disabled={!isReceived}
                onChange={(e) => {
                  setReceivedDate(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 3. SPOC Person Name */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                SPOC Person Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter SPOC Person Name"
                value={spocPersonName}
                disabled={!isReceived}
                onChange={(e) => {
                  setSpocPersonName(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 4. Remark */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Remark <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter receipt notes / remark (e.g. Received in good condition)"
                value={remark}
                disabled={!isReceived}
                onChange={(e) => {
                  setRemark(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleSaveReceived}
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs sm:text-sm font-bold bg-[#3D0C13] hover:bg-[#2B080D] text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : "Confirm OMR Received"}
            </button>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
