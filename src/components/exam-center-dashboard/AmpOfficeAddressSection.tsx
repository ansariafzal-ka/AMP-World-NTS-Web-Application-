"use client";

import React, { useState, useEffect } from "react";
import SectionCard from "./SectionCard";
import { HEAD_OFFICE_DETAILS } from "./dashboardData";

interface AmpOfficeAddressSectionProps {
  centreCode?: string;
}

export default function AmpOfficeAddressSection({
  centreCode,
}: AmpOfficeAddressSectionProps) {
  // 1. Exam Centre Return Dispatch Details (Editable by Exam Centre)
  const [centreDispatched, setCentreDispatched] = useState<boolean>(false);
  const [centreDispatchDate, setCentreDispatchDate] = useState<string>("");
  const [centreSpocName, setCentreSpocName] = useState<string>("");
  const [centreVendorName, setCentreVendorName] = useState<string>("");
  const [centreTrackingNumber, setCentreTrackingNumber] = useState<string>("");
  const [centreRemark, setCentreRemark] = useState<string>("");

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  // 2. Head Office OMR Received Confirmation (View Only for Exam Centre)
  const [headOfficeReceived, setHeadOfficeReceived] = useState<boolean>(true);
  const [headOfficeReceivedDate, setHeadOfficeReceivedDate] = useState<string>("2026-10-18");
  const [headOfficeSpocName, setHeadOfficeSpocName] = useState<string>("AMP Central Coordinator");
  const [headOfficeRemark, setHeadOfficeRemark] = useState<string>("Received all packets intact & verified");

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

            if (data.hoReceived !== undefined) setHeadOfficeReceived(!!data.hoReceived);
            if (data.hoReceivedDate) setHeadOfficeReceivedDate(data.hoReceivedDate);
            if (data.hoReceivedSpocName) setHeadOfficeSpocName(data.hoReceivedSpocName);
            if (data.hoReceivedRemark) setHeadOfficeRemark(data.hoReceivedRemark);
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

        {/* 1. Exam Centre Return Dispatch Section (Editable) */}
        <div className="mt-6 pt-5 border-t border-zinc-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <h4 className="text-sm sm:text-base font-bold text-zinc-900">
                OMR Dispatched from Exam Centre
              </h4>
              <p className="text-xs text-zinc-500">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-zinc-50/80 p-4 rounded-xl border border-zinc-200">
            {/* 1. Checkbox */}
            <div className="flex items-center gap-3 sm:pt-6">
              <label className="relative flex items-center gap-2.5 cursor-pointer select-none">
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

            {/* 3. SPOC Person Name */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                SPOC Person Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter SPOC Person Name"
                value={centreSpocName}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreSpocName(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 4. Vendor Name */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Vendor Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Speed Post, DTDC, Blue Dart"
                value={centreVendorName}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreVendorName(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 5. Tracking Number */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Tracking Number <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter AWB / Tracking Consignment No."
                value={centreTrackingNumber}
                disabled={!centreDispatched}
                onChange={(e) => {
                  setCentreTrackingNumber(e.target.value);
                  setSaveStatus("idle");
                }}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#3D0C13] focus:border-[#3D0C13] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 6. Remark */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Remark <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter dispatch notes / remark"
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
                type="date"
                value={headOfficeReceivedDate}
                disabled
                readOnly
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>

            {/* 3. Admin Received SPOC */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                SPOC Person Name
              </label>
              <input
                type="text"
                value={headOfficeSpocName}
                disabled
                readOnly
                placeholder="SPOC Person Name"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>

            {/* 4. Admin Received Remark */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Remark
              </label>
              <input
                type="text"
                value={headOfficeRemark}
                disabled
                readOnly
                placeholder="Remark"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-zinc-100 border border-zinc-300 rounded-lg text-zinc-700 cursor-not-allowed select-none"
              />
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
