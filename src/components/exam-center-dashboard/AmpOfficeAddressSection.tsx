"use client";

import React, { useState, useEffect } from "react";
import SectionCard from "./SectionCard";
import { HEAD_OFFICE_DETAILS } from "./dashboardData";

interface AmpOfficeAddressSectionProps {
  centreCode?: string;
  capacityAllocated?: number;
}

export default function AmpOfficeAddressSection({
  centreCode,
  capacityAllocated,
}: AmpOfficeAddressSectionProps) {
  // 1. Exam Centre Return Dispatch Details (Editable by Exam Centre)
  const [centreDispatched, setCentreDispatched] = useState<boolean>(false);
  const [centreDispatchDate, setCentreDispatchDate] = useState<string>("");
  const [centreSpocName, setCentreSpocName] = useState<string>("");
  const [centreVendorName, setCentreVendorName] = useState<string>("");
  const [centreTrackingNumber, setCentreTrackingNumber] = useState<string>("");
  const [centreRemark, setCentreRemark] = useState<string>("");
  const [centreTotalOmrDispatched, setCentreTotalOmrDispatched] = useState<string | number>("");

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  // 2. Head Office OMR Received Confirmation (View Only for Exam Centre)
  const [headOfficeReceived, setHeadOfficeReceived] = useState<boolean>(false);
  const [headOfficeReceivedDate, setHeadOfficeReceivedDate] = useState<string>("");
  const [headOfficeSpocName, setHeadOfficeSpocName] = useState<string>("");
  const [headOfficeRemark, setHeadOfficeRemark] = useState<string>("");
  const [headOfficeTotalOmrReceived, setHeadOfficeTotalOmrReceived] = useState<string | number>("");

  useEffect(() => {
    let isMounted = true;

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
            if (data.centreDispatched !== undefined) {
              setCentreDispatched(!!data.centreDispatched);
            }
            if (data.centreDispatchDate) setCentreDispatchDate(data.centreDispatchDate);
            if (data.centreSpocName) setCentreSpocName(data.centreSpocName);
            if (data.centreVendorName) setCentreVendorName(data.centreVendorName);
            if (data.centreTrackingNumber) setCentreTrackingNumber(data.centreTrackingNumber);
            if (data.centreRemark) setCentreRemark(data.centreRemark);
            if (data.centreDispatchedCount !== undefined && data.centreDispatchedCount !== null) {
              setCentreTotalOmrDispatched(data.centreDispatchedCount);
            } else if (data.centreTotalOmrDispatched !== undefined && data.centreTotalOmrDispatched !== null) {
              setCentreTotalOmrDispatched(data.centreTotalOmrDispatched);
            } else {
              setCentreTotalOmrDispatched("");
            }

            setHeadOfficeReceived(!!(data.hoReceived ?? false));
            setHeadOfficeReceivedDate(data.hoReceivedDate || "");
            setHeadOfficeSpocName(data.hoReceivedSpocName || "");
            setHeadOfficeRemark(data.hoReceivedRemark || "");
            if (data.hoReceivedCount !== undefined && data.hoReceivedCount !== null) {
              setHeadOfficeTotalOmrReceived(data.hoReceivedCount);
            } else if (data.hoTotalOmrReceived !== undefined && data.hoTotalOmrReceived !== null) {
              setHeadOfficeTotalOmrReceived(data.hoTotalOmrReceived);
            } else {
              setHeadOfficeTotalOmrReceived("");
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

  const handleSaveCentreDispatch = async () => {
    setSaveStatus("idle");
    setStatusMessage("");

    // Mandatory Validation
    if (!centreDispatched) {
      setSaveStatus("error");
      setStatusMessage("Please check 'OMR Dispatched' to confirm return dispatch.");
      return;
    }
    if (!centreDispatchDate) {
      setSaveStatus("error");
      setStatusMessage("Dispatch Date is mandatory.");
      return;
    }
    if (!centreSpocName.trim()) {
      setSaveStatus("error");
      setStatusMessage("SPOC Person Name is mandatory.");
      return;
    }
    if (!centreVendorName.trim()) {
      setSaveStatus("error");
      setStatusMessage("Vendor Name is mandatory.");
      return;
    }
    if (!centreTrackingNumber.trim()) {
      setSaveStatus("error");
      setStatusMessage("Tracking Number is mandatory.");
      return;
    }
    if (!centreRemark.trim()) {
      setSaveStatus("error");
      setStatusMessage("Remark is mandatory.");
      return;
    }
    if (!centreTotalOmrDispatched || Number(centreTotalOmrDispatched) <= 0) {
      setSaveStatus("error");
      setStatusMessage("Total OMR Sheets Dispatched is mandatory.");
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
          isDispatched: centreDispatched,
          dispatchDate: centreDispatchDate,
          spocPersonName: centreSpocName.trim(),
          vendorName: centreVendorName.trim(),
          trackingNumber: centreTrackingNumber.trim(),
          remark: centreRemark.trim(),
          dispatchedCount: Number(centreTotalOmrDispatched),
          centreTotalOmrDispatched: Number(centreTotalOmrDispatched),
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 4000);
      } else {
        setSaveStatus("error");
        setStatusMessage(json.message || "Failed to save return dispatch details.");
      }
    } catch (err: unknown) {
      setSaveStatus("error");
      setStatusMessage(err instanceof Error ? err.message : "Error saving dispatch details.");
    } finally {
      setIsSaving(false);
    }
  };

  const isAllDispatchFieldsFilled = Boolean(
    centreDispatched &&
    centreDispatchDate &&
    centreTotalOmrDispatched &&
    Number(centreTotalOmrDispatched) > 0 &&
    centreSpocName.trim() &&
    centreVendorName.trim() &&
    centreTrackingNumber.trim() &&
    centreRemark.trim()
  );

  return (
    <SectionCard id="amp-address" title="AMP OFFICE ADDRESS">
      <div className="p-5 sm:p-6 text-xs sm:text-sm text-zinc-800 space-y-4">
        {/* Address Info */}
        <div className="space-y-1 font-medium leading-relaxed">
          <div className="font-bold text-zinc-900">To,</div>
          <div className="font-bold text-[#3D0C13]">{HEAD_OFFICE_DETAILS.recipient}</div>
          <div className="font-semibold text-zinc-900">{HEAD_OFFICE_DETAILS.organization}</div>
          <div>{HEAD_OFFICE_DETAILS.addressLine1}</div>
          <div>{HEAD_OFFICE_DETAILS.addressLine2}</div>
          <div className="flex items-center gap-2 pt-0.5">
            <strong className="text-zinc-900">Contact No:</strong>{" "}
            <a
              href={`tel:${HEAD_OFFICE_DETAILS.contactPhone}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-mono text-xs font-semibold border border-zinc-200 shadow-2xs transition-colors"
            >
              <svg className="w-3 h-3 text-[#3D0C13]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
              </svg>
              <span>{HEAD_OFFICE_DETAILS.contactPhone}</span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="/PlainAddress.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#3D0C13] hover:bg-[#2B080D] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            <span>Download Address Slip</span>
          </a>
        </div>

        {/* 1. Exam Centre Return Dispatch Section */}
        <div className="mt-6 pt-5 border-t border-zinc-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h4 className="text-sm sm:text-base font-bold text-zinc-900">
                    OMR Dispatched from Exam Centre
                  </h4>
                  {isAllDispatchFieldsFilled ? (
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
                  Confirm the dispatch of physical OMR sheets sent back to AMP Head Office.
                </p>
              </div>
              {saveStatus === "success" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 animate-fadeIn">
                  <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                  OMR dispatch confirmed successfully
                </span>
              )}
              {saveStatus === "error" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 animate-fadeIn">
                  {statusMessage || "Failed to save. Please fill all mandatory fields."}
                </span>
              )}
            </div>

            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4.5 rounded-xl border-2 transition-all ${
              isAllDispatchFieldsFilled
                ? "bg-emerald-50/20 border-emerald-300 shadow-2xs"
                : "bg-rose-50/50 border-rose-200 border-l-4 border-l-[#3D0C13] shadow-sm"
            }`}>
              {/* 1. Checkbox */}
              <div className="flex items-center gap-3 sm:pt-6">
                <label className="relative flex items-center gap-2.5 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={centreDispatched}
                    onChange={(e) => {
                      setCentreDispatched(e.target.checked);
                      if (!e.target.checked) {
                        setCentreDispatchDate("");
                      }
                      setSaveStatus("idle");
                    }}
                    className="w-4 h-4 rounded border-zinc-300 text-[#3D0C13] focus:ring-[#3D0C13] cursor-pointer"
                  />
                <span className="text-xs sm:text-sm font-bold text-zinc-800">
                  OMR Dispatched <span className="text-rose-600">*</span>
                </span>
              </label>
            </div>

            {/* 2. Dispatch Date */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Dispatch Date <span className="text-rose-600">*</span>
              </label>
              <input
                type="date"
                value={centreDispatchDate}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreDispatchDate(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 3. Total OMR Sheets Dispatched (Editable by Exam Centre) */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Total OMR Sheets Dispatched <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                min={1}
                placeholder="e.g. 200"
                value={centreTotalOmrDispatched}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreTotalOmrDispatched(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed font-semibold"
              />
            </div>

            {/* 4. SPOC Person Name */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                SPOC Person Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter Centre SPOC / In-charge Name"
                value={centreSpocName}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreSpocName(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 5. Vendor Name */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Vendor Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. India Post, DTDC, Blue Dart, By Hand"
                value={centreVendorName}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreVendorName(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 6. Tracking Number */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Tracking Number <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. AWB123456789 / Docket No."
                value={centreTrackingNumber}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreTrackingNumber(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 7. Remark (Full Width) */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Remark <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Sealed parcel with verified OMR sheets dispatched"
                value={centreRemark}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreRemark(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleSaveCentreDispatch}
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs sm:text-sm font-bold bg-[#3D0C13] hover:bg-[#2B080D] text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? "Saving..." : "Confirm OMR Dispatched"}
            </button>
          </div>
        </div>

        {/* 2. OMR Received at AMP Head Office (View Only on Exam Centre Dashboard) */}
        <div className="mt-6 pt-5 border-t border-zinc-200">
          <div className="mb-3">
            <h4 className="text-sm sm:text-base font-bold text-zinc-900">
              OMR Received at AMP Head Office
            </h4>
            <p className="text-xs text-zinc-500">
              Receipt confirmation by AMP Head Office (View Only).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-zinc-50/80 p-4 rounded-xl border border-zinc-200">
            {/* 1. Admin Received Checkbox */}
            <div className="flex items-center gap-3 sm:pt-6">
              <label className="relative flex items-center gap-2.5 cursor-not-allowed select-none">
                <input
                  type="checkbox"
                  checked={headOfficeReceived}
                  disabled
                  readOnly
                  className="w-4 h-4 rounded border-zinc-300 text-[#3D0C13] focus:ring-[#3D0C13] cursor-not-allowed opacity-90"
                />
                <span className="text-xs sm:text-sm font-bold text-zinc-800">
                  OMR Received
                </span>
              </label>
            </div>

            {/* 2. Admin Received Date */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Received Date
              </label>
              <input
                type="text"
                value={headOfficeReceived && headOfficeReceivedDate ? headOfficeReceivedDate : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>

            {/* 3. Total OMR Sheets Received (View Only) */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Total OMR Sheets Received
              </label>
              <input
                type="text"
                value={headOfficeReceived && headOfficeTotalOmrReceived !== null && headOfficeTotalOmrReceived !== undefined && headOfficeTotalOmrReceived !== "" && Number(headOfficeTotalOmrReceived) > 0 ? headOfficeTotalOmrReceived : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none font-semibold"
              />
            </div>

            {/* 4. Admin Received SPOC */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                SPOC Person Name
              </label>
              <input
                type="text"
                value={headOfficeReceived && headOfficeSpocName ? headOfficeSpocName : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>

            {/* 5. Admin Received Remark */}
            <div className="sm:col-span-2 lg:col-span-2">
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Remark
              </label>
              <input
                type="text"
                value={headOfficeReceived && headOfficeRemark ? headOfficeRemark : "-"}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>
          </div>
        </div>

      </div>
    </SectionCard>
  );
}
