"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import AdminExamCentreOperationsModal from "./AdminExamCentreOperationsModal";

interface MetricsData {
  totalExamCentres: number;
  activeCentres: number;
  underReviewCentres: number;
  totalSeatingCapacity: number;
  averageFillRate: number;
}

interface StateItem {
  StateId: number;
  StateName: string;
}

interface ExamCentreRow {
  id: number;
  examCentreId: string;
  examCentreCode: string;
  centreName: string;
  institutionName: string;
  address: string;
  pincode: string;
  board: string;
  highestClass: string;
  expectedStudents: number;
  capacity: number;
  status: string;
  stateId: number | null;
  stateName: string;
  districtId: number | null;
  districtName: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  hoDispatched: boolean;
  hoDispatchDate: string | null;
  hoDispatchedCount: number | null;
  centreReceived: boolean;
  centreReceivedDate: string | null;
  centreDispatched: boolean;
  centreDispatchDate: string | null;
  centreDispatchedCount: number | null;
  hoReceived: boolean;
  hoReceivedDate: string | null;
  hoReceivedCount: number | null;
}

interface GlobalConfigItem {
  ConfigKey: string;
  ConfigValue: string;
  Title: string;
  Category: string;
  Description?: string;
}

export default function AdminExamCentreMaster() {
  // 1. Data States
  const [metrics, setMetrics] = useState<MetricsData>({
    totalExamCentres: 1544,
    activeCentres: 1544,
    underReviewCentres: 0,
    totalSeatingCapacity: 353695,
    averageFillRate: 0,
  });
  const [states, setStates] = useState<StateItem[]>([]);
  const [centres, setCentres] = useState<ExamCentreRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // 2. Filter & Pagination States
  const [search, setSearch] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);

  // 3. Global Config Panel State
  const [showConfigPanel, setShowConfigPanel] = useState<boolean>(false);
  const [configs, setConfigs] = useState<GlobalConfigItem[]>([]);
  const [configTab, setConfigTab] = useState<"guidelines" | "omr" | "question_papers">("guidelines");
  const [savingConfig, setSavingConfig] = useState<boolean>(false);
  const [configToast, setConfigToast] = useState<string | null>(null);

  // 4. Modal Operations State
  const [selectedCentreCode, setSelectedCentreCode] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Fetch States once
  useEffect(() => {
    async function loadStates() {
      try {
        const res = await fetch("/api/admin/exam-centres/states");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setStates(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch states:", err);
      }
    }
    loadStates();
  }, []);

  // Fetch Global Config
  const loadGlobalConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/exam-centres/global-config");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setConfigs(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch global config:", err);
    }
  }, []);

  useEffect(() => {
    loadGlobalConfig();
  }, [loadGlobalConfig]);

  // Fetch Centres Master List
  const fetchCentres = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (selectedState) params.set("stateId", selectedState);
      if (statusFilter && statusFilter !== "all") params.set("status", statusFilter);
      params.set("page", String(page));
      params.set("limit", String(pageSize));

      const res = await fetch(`/api/admin/exam-centres?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (json.success && json.data) {
        setCentres(json.data.centres || []);
        if (json.data.metrics) setMetrics(json.data.metrics);
        if (json.data.pagination) {
          setTotalPages(json.data.pagination.totalPages || 1);
          setTotalRecords(json.data.pagination.totalRecords || 0);
        }
      }
    } catch (err) {
      console.error("Failed to load centres:", err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedState, statusFilter, page, pageSize]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCentres();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchCentres]);

  // Handle Global Config Save
  const handleSaveConfigs = async () => {
    setSavingConfig(true);
    setConfigToast(null);
    try {
      const items = configs.map((c) => ({
        configKey: c.ConfigKey,
        configValue: c.ConfigValue,
      }));
      const res = await fetch("/api/admin/exam-centres/global-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setConfigToast("Global settings & links saved successfully!");
        setConfigs(json.data || configs);
        setTimeout(() => setConfigToast(null), 3500);
      } else {
        alert(json.message || "Failed to save settings.");
      }
    } catch {
      alert("Network error while saving settings.");
    } finally {
      setSavingConfig(false);
    }
  };

  const updateConfigValue = (key: string, value: string) => {
    setConfigs((prev) =>
      prev.map((item) => (item.ConfigKey === key ? { ...item, ConfigValue: value } : item))
    );
  };

  // 3.1 Question Papers Matrix Helpers
  const QP_ROWS = useMemo(() => [
    { key: "8", label: "8th", isSchool: true },
    { key: "9", label: "IX", isSchool: true },
    { key: "10", label: "X", isSchool: true },
    { key: "11_12", label: "XI & XII", isSchool: false },
    { key: "senior", label: "Senior College", isSchool: false },
  ], []);

  const QP_COLS = useMemo(() => [
    { key: "english", label: "English" },
    { key: "hindi", label: "Hindi" },
    { key: "urdu", label: "Urdu" },
    { key: "gujarati", label: "Gujarati" },
    { key: "bengali", label: "Bengali" },
    { key: "tamil", label: "Tamil" },
  ], []);

  const qpMatrix: Record<string, string> = useMemo(() => {
    const item = configs.find((c) => c.ConfigKey === "QUESTION_PAPERS_MATRIX");
    if (!item || !item.ConfigValue) return {};
    try {
      return JSON.parse(item.ConfigValue);
    } catch {
      return {};
    }
  }, [configs]);

  const updateQpCell = (cellKey: string, value: string) => {
    const updated = { ...qpMatrix, [cellKey]: value };
    updateConfigValue("QUESTION_PAPERS_MATRIX", JSON.stringify(updated));
  };

  const handleOpenOps = (code: string) => {
    setSelectedCentreCode(code);
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-zinc-900 font-sans antialiased">
      
      {/* 1. Top Header */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
              Exam Centre Operations
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500">
              Manage AMP NTS exam centre operations, OMR tracking &amp; attendance sheets
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowConfigPanel((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold border border-zinc-300 rounded-lg bg-white hover:bg-zinc-50 text-zinc-700 shadow-2xs transition-colors cursor-pointer"
            >
              ⚙️ {showConfigPanel ? "Hide Guidelines & Links" : "Configure Guidelines & Links"}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Global Guidelines, OMR Links & Question Papers Configuration Drawer */}
      {showConfigPanel && (
        <div className="p-5 bg-white border border-[#610D17]/30 rounded-2xl shadow-md space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-zinc-100 gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#610D17]">
                Global Exam Guidelines, OMR Links &amp; Question Papers
              </h3>
              <p className="text-xs text-zinc-500">
                Updating these links will dynamically reflect on every Exam Centre&apos;s dashboard in real-time.
              </p>
            </div>
            {configToast && (
              <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md">
                ✓ {configToast}
              </span>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 pb-2.5">
            <button
              type="button"
              onClick={() => setConfigTab("guidelines")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                configTab === "guidelines"
                  ? "bg-[#610D17] text-white shadow-xs"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80"
              }`}
            >
              <span>📋</span>
              <span>1. Guidelines &amp; Video</span>
            </button>
            <button
              type="button"
              onClick={() => setConfigTab("omr")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                configTab === "omr"
                  ? "bg-[#610D17] text-white shadow-xs"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80"
              }`}
            >
              <span>📄</span>
              <span>2. OMR Sheet Links</span>
            </button>
            <button
              type="button"
              onClick={() => setConfigTab("question_papers")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                configTab === "question_papers"
                  ? "bg-[#610D17] text-white shadow-xs"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80"
              }`}
            >
              <span>📝</span>
              <span>3. Question Papers Matrix</span>
            </button>
          </div>

          {/* Tab 1: Guidelines & Video */}
          {configTab === "guidelines" && (
            <div className="space-y-2 animate-in fade-in duration-150">
              <p className="text-xs text-zinc-500">
                Instruction guidelines and orientation training links shown on the Exam Centre dashboard:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {configs
                  .filter((c) => c.Category === "GUIDELINES")
                  .map((item) => (
                    <div key={item.ConfigKey} className="p-3 bg-zinc-50/70 border border-zinc-200 rounded-xl space-y-1.5">
                      <label className="block text-xs font-bold text-zinc-800">
                        {item.Title}
                      </label>
                      <input
                        type="text"
                        value={item.ConfigValue}
                        onChange={(e) => updateConfigValue(item.ConfigKey, e.target.value)}
                        placeholder="Enter Google Drive, YouTube or web URL"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#610D17] text-zinc-900 placeholder:text-zinc-400"
                      />
                      {item.Description && (
                        <span className="text-[11px] text-zinc-400 block truncate">
                          {item.Description}
                        </span>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Tab 2: OMR Sheet Links */}
          {configTab === "omr" && (
            <div className="space-y-2 animate-in fade-in duration-150">
              <p className="text-xs text-zinc-500">
                Printable and sample OMR sheet download URLs for centres:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                {configs
                  .filter((c) => c.Category === "OMR_LINKS")
                  .map((item) => (
                    <div key={item.ConfigKey} className="p-3 bg-zinc-50/70 border border-zinc-200 rounded-xl space-y-1.5">
                      <label className="block text-xs font-bold text-zinc-800">
                        {item.Title}
                      </label>
                      <input
                        type="text"
                        value={item.ConfigValue}
                        onChange={(e) => updateConfigValue(item.ConfigKey, e.target.value)}
                        placeholder="Enter Google Drive or Web URL"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#610D17] text-zinc-900 placeholder:text-zinc-400"
                      />
                      {item.Description && (
                        <span className="text-[11px] text-zinc-400 block truncate">
                          {item.Description}
                        </span>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Tab 3: Question Papers Matrix */}
          {configTab === "question_papers" && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <p className="text-zinc-600">
                  Paste the direct download URL for each class and medium. If a cell is left empty, the dashboard shows the 24-hour schedule notice.
                </p>
                <span className="font-semibold text-zinc-500 whitespace-nowrap">
                  {Object.values(qpMatrix).filter((v) => Boolean(v && v.trim())).length} / 20 Papers Linked
                </span>
              </div>

              <div className="overflow-x-auto border border-zinc-200 rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-700 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3 border-r border-zinc-200 w-28 bg-zinc-100/50">Class</th>
                      {QP_COLS.map((col) => (
                        <th key={col.key} className="py-2.5 px-2.5 text-center border-r last:border-r-0 border-zinc-200 min-w-[140px]">
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {QP_ROWS.map((row) => (
                      <tr key={row.key} className="hover:bg-zinc-50/50">
                        <td className="py-2 px-3 font-bold text-zinc-900 border-r border-zinc-200 bg-zinc-50/40">
                          {row.label}
                        </td>
                        {QP_COLS.map((col) => {
                          const cellKey = `${row.key}_${col.key}`;
                          const isAllowed = col.key === "english" || row.isSchool;
                          if (!isAllowed) {
                            return (
                              <td key={col.key} className="py-2 px-2.5 text-center text-zinc-300 font-bold border-r last:border-r-0 border-zinc-200 bg-zinc-50/30 select-none">
                                —
                              </td>
                            );
                          }
                          const val = qpMatrix[cellKey] || "";
                          return (
                            <td key={col.key} className="p-1.5 border-r last:border-r-0 border-zinc-200">
                              <input
                                type="text"
                                value={val}
                                onChange={(e) => updateQpCell(cellKey, e.target.value)}
                                placeholder="Paste link..."
                                className="w-full px-2 py-1 text-[11px] bg-zinc-50 border border-zinc-300 rounded focus:outline-none focus:ring-1 focus:ring-[#610D17] focus:bg-white text-zinc-900 placeholder:text-zinc-300"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Feature Toggles & Save Bar */}
          <div className="pt-3 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-5 items-center">
              <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
                Feature Toggles:
              </span>
              {configs
                .filter((c) => c.Category === "TOGGLES" && c.ConfigKey !== "ENABLE_RETURN_DISPATCH")
                .map((toggle) => (
                  <label key={toggle.ConfigKey} className="inline-flex items-center gap-2 cursor-pointer text-xs select-none">
                    <input
                      type="checkbox"
                      checked={toggle.ConfigValue === "1" || toggle.ConfigValue === "true"}
                      onChange={(e) => updateConfigValue(toggle.ConfigKey, e.target.checked ? "1" : "0")}
                      className="w-4 h-4 rounded border-zinc-300 text-[#610D17] focus:ring-[#610D17] cursor-pointer"
                    />
                    <span className="font-semibold text-zinc-800">{toggle.Title}</span>
                  </label>
                ))}
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSaveConfigs}
                disabled={savingConfig}
                className="px-5 py-2 text-xs sm:text-sm font-bold bg-[#610D17] hover:bg-[#4a0a11] text-white rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {savingConfig ? "Saving Settings..." : "Save Global Settings"}
              </button>
            </div>
          </div>
        </div>
      )}


      {/* 4. Filter Toolbar & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <span className="absolute left-3 top-2.5 text-zinc-400 text-xs">🔍</span>
            <input
              type="text"
              placeholder="Search by centre name, code, district, SPOC..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#610D17] focus:bg-white text-zinc-900 placeholder:text-zinc-400"
            />
          </div>

          {/* State Filter */}
          <select
            value={selectedState}
            onChange={(e) => {
              setSelectedState(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#610D17] text-zinc-900"
          >
            <option value="">All States</option>
            {states.map((s) => (
              <option key={s.StateId} value={s.StateId}>
                {s.StateName}
              </option>
            ))}
          </select>

          {/* Status Pills */}
          <div className="flex items-center p-1 bg-zinc-100 rounded-lg">
            <button
              onClick={() => {
                setStatusFilter("all");
                setPage(1);
              }}
              className="px-3 py-1.5 text-xs font-bold rounded-md bg-zinc-900 text-white cursor-pointer"
            >
              All ({metrics.totalExamCentres})
            </button>
          </div>
        </div>
      </div>

      {/* 5. Live Data Table */}
      <div className="bg-white border border-zinc-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-700">
            <thead className="bg-zinc-50 text-[11px] font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3">Centre Code</th>
                <th className="px-4 py-3">Centre ID</th>
                <th className="px-4 py-3">Centre Name</th>
                <th className="px-4 py-3">State &amp; District</th>
                <th className="px-3 py-3 text-center">Capacity</th>
                <th className="px-3 py-3 text-center">HO Dispatched</th>
                <th className="px-3 py-3 text-center">Centre Received</th>
                <th className="px-3 py-3 text-center">Centre Returned</th>
                <th className="px-3 py-3 text-center">HO Return Recv</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-zinc-400">
                    <div className="inline-block w-6 h-6 border-2 border-[#610D17] border-t-transparent rounded-full animate-spin mb-1" />
                    <div>Loading live exam centres...</div>
                  </td>
                </tr>
              ) : centres.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-zinc-400">
                    No exam centres match the search criteria.
                  </td>
                </tr>
              ) : (
                centres.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => handleOpenOps(c.examCentreCode)}
                    className="hover:bg-amber-50/40 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-zinc-900">
                      {c.examCentreCode || "-"}
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-500">
                      {c.examCentreId || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-zinc-900">{c.centreName}</div>
                      <div className="text-[11px] text-zinc-400 truncate max-w-xs">
                        {c.contactPerson ? `${c.contactPerson} • ${c.contactPhone}` : c.institutionName}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-zinc-800 font-semibold">{c.stateName}</div>
                      <div className="text-[11px] text-zinc-400">{c.districtName}</div>
                    </td>
                    <td className="px-3 py-3 text-center font-bold text-zinc-900">
                      {c.capacity || c.expectedStudents || "-"}
                    </td>

                    {/* Stage 1 HO Dispatched */}
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.hoDispatched
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {c.hoDispatched ? `Sent (${c.hoDispatchedCount ?? "✓"})` : "Pending"}
                      </span>
                    </td>

                    {/* Stage 1 Centre Received */}
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.centreReceived
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {c.centreReceived ? "Received" : "Pending"}
                      </span>
                    </td>

                    {/* Stage 2 Centre Return Dispatched */}
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.centreDispatched
                            ? "bg-blue-100 text-blue-800"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {c.centreDispatched ? `Shipped (${c.centreDispatchedCount ?? "✓"})` : "Not Returned"}
                      </span>
                    </td>

                    {/* Stage 2 HO Received */}
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.hoReceived
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {c.hoReceived ? `Recv (${c.hoReceivedCount ?? "✓"})` : "Pending"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Bar */}
        <div className="p-3 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-600 bg-zinc-50/50">
          <div>
            Showing <span className="font-semibold">{centres.length}</span> of{" "}
            <span className="font-semibold">{totalRecords}</span> centres (Page{" "}
            <span className="font-semibold">{page}</span> of{" "}
            <span className="font-semibold">{totalPages}</span>)
          </div>

          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 bg-white border border-zinc-300 rounded text-xs text-black font-semibold"
            >
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
              <option value={100}>100 per page</option>
            </select>

            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 bg-white border border-zinc-300 rounded text-xs text-zinc-900 font-semibold hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 bg-white border border-zinc-300 rounded text-xs text-zinc-900 font-semibold hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* 6. Admin Centre Operations Modal */}
      {selectedCentreCode && (
        <AdminExamCentreOperationsModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedCentreCode(null);
          }}
          centreCode={selectedCentreCode}
          onSuccessRefresh={fetchCentres}
        />
      )}
    </div>
  );
}
