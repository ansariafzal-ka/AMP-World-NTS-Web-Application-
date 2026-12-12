"use client";

import React, { useState, useEffect, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

interface ExamCentreRow {
  id: number;
  centreCode: string;
  centreName: string;
  district?: string;
  city?: string;
  state: string;
  ampObserver: string;
}

interface PaginationMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

const INITIAL_STATES = [
  "Andaman And Nicobar Islands",
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu And Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "The Dadra And Nagar Haveli And Daman And Diu",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export default function ExamCentreListPage() {
  const [centres, setCentres] = useState<ExamCentreRow[]>([]);
  const [states, setStates] = useState<string[]>(INITIAL_STATES);
  const [selectedState, setSelectedState] = useState<string>("All");
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 25,
    totalRecords: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [isPending, startTransition] = useTransition();

  // Dynamic debounced search: Automatically trigger query on typing without needing a button
  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchInput]);

  // Fetch centres and dynamic states list whenever page, selectedState, or searchQuery changes
  useEffect(() => {
    let isMounted = true;
    async function fetchCentres() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", "25");
        if (selectedState && selectedState !== "All") params.set("state", selectedState);
        if (searchQuery.trim()) params.set("search", searchQuery.trim());

        const res = await fetch(`/api/exam-center/public-list?${params.toString()}`, {
          cache: "no-store",
        });
        const json = await res.json();

        if (json.success && json.data && isMounted) {
          setCentres(json.data.centres || []);
          if (json.data.pagination) {
            setPagination(json.data.pagination);
          }
          if (Array.isArray(json.data.states) && json.data.states.length > 0) {
            setStates(json.data.states);
          }
        } else if (isMounted) {
          setCentres([]);
        }
      } catch (err) {
        console.error("Failed to fetch public centres:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchCentres();
    return () => {
      isMounted = false;
    };
  }, [page, selectedState, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 font-sans text-zinc-900 antialiased">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">

        {/* =========================================================================
            1. TOP HEADER & CATEGORY STRIP
        ========================================================================= */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
          {/* Top Title Area with Official NTS Logo */}
          <div className="p-5 sm:p-6 flex items-center gap-5 sm:gap-7 bg-white border-b border-zinc-200">
            {/* Logo (Increased size, no white container box) */}
            <div className="shrink-0">
              <Image
                src="/nts-logo-2026.webp"
                alt="AMP NTS 2026 Logo"
                width={120}
                height={120}
                className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 object-contain"
                priority
              />
            </div>

            {/* Title & Description */}
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-zinc-900 tracking-tight">
                Exam Centres List
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1 sm:mt-1.5 font-normal leading-relaxed">
                List of examination centres, locations, and appointed observers for AMP National Talent Search 2026.
              </p>
            </div>
          </div>

          {/* Category & Date Strip */}
          <div className="bg-[#610D17] text-white px-5 sm:px-6 py-3 border-t border-[#4A0D15]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-xs font-sans items-center">
              {/* Schools */}
              <div className="border-b sm:border-b-0 sm:border-r border-white/20 pb-2 sm:pb-0 pr-3">
                <div className="font-bold text-white text-[13px] tracking-wide">Schools</div>
                <div className="text-rose-100/80 text-[11px] font-medium">8th, 9th &amp; 10th Students</div>
              </div>

              {/* Junior Colleges */}
              <div className="border-b sm:border-b-0 sm:border-r border-white/20 pb-2 sm:pb-0 pr-3">
                <div className="font-bold text-white text-[13px] tracking-wide">Junior / Intermediate Colleges</div>
                <div className="text-rose-100/80 text-[11px] font-medium">11th &amp; 12th Students</div>
              </div>

              {/* Senior Colleges */}
              <div className="border-b sm:border-b-0 lg:border-r border-white/20 pb-2 sm:pb-0 pr-3">
                <div className="font-bold text-white text-[13px] tracking-wide">Senior / Degree Colleges</div>
                <div className="text-rose-100/80 text-[11px] font-medium">Undergraduate Students</div>
              </div>

              {/* Exam Date */}
              <div className="flex items-center gap-2.5 sm:justify-start lg:justify-end">
                <svg className="w-5 h-5 text-amber-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 9v7.5" />
                </svg>
                <div className="leading-tight">
                  <span className="text-[10px] uppercase font-bold text-rose-200/90 block tracking-wider">Exam Date</span>
                  <span className="text-sm font-extrabold text-white tracking-wide">19th Dec 2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            2. SEARCH & FILTER CONTROLS BAR
        ========================================================================= */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input (Dynamic Search) */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-lg">
            <input
              type="text"
              placeholder="Search by centre code, name, district or observer..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm bg-zinc-50 hover:bg-white focus:bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#610D17]/20 focus:border-[#610D17] text-zinc-900 transition-all placeholder:text-zinc-400"
            />
            <svg
              className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-3 top-3 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                title="Clear search"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </form>

          {/* Filter Dropdown & Clear */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* State Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-zinc-500 font-semibold hidden sm:inline">State:</span>
              <select
                value={selectedState}
                onChange={(e) => handleStateChange(e.target.value)}
                className="px-3 py-2 text-xs sm:text-sm bg-zinc-50 hover:bg-white border border-zinc-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#610D17] font-medium text-zinc-800 transition-colors cursor-pointer"
              >
                <option value="All">All States (All India)</option>
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear Filters (if active) */}
            {(selectedState !== "All" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedState("All");
                  setSearchInput("");
                  setSearchQuery("");
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* =========================================================================
            3. MODERN DATA TABLE
        ========================================================================= */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              {/* Header Row */}
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-zinc-200 text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                  <th scope="col" className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                    Centre Code
                  </th>
                  <th scope="col" className="py-3.5 px-4 sm:px-6">
                    Exam Centre Name
                  </th>
                  <th scope="col" className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                    District
                  </th>
                  <th scope="col" className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                    State
                  </th>
                  <th scope="col" className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                    AMP Observer
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-zinc-100 text-xs sm:text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-zinc-500">
                      <div className="inline-block w-8 h-8 border-3 border-[#610D17] border-t-transparent rounded-full animate-spin mb-3" />
                      <div className="text-xs font-semibold text-zinc-600">Loading Exam Centres...</div>
                    </td>
                  </tr>
                ) : centres.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-zinc-500">
                      <svg
                        className="w-12 h-12 text-zinc-300 mx-auto mb-3"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                      </svg>
                      <p className="font-bold text-zinc-700 text-sm">No exam centres found</p>
                      <p className="text-xs text-zinc-400 mt-1">Try adjusting your search keywords or state filter.</p>
                    </td>
                  </tr>
                ) : (
                  centres.map((item) => (
                    <tr
                      key={item.id || item.centreCode}
                      className="hover:bg-zinc-50/70 transition-colors"
                    >
                      {/* 1. Centre Code: Plain text, no grey badge container */}
                      <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap align-middle font-mono text-xs sm:text-sm font-semibold text-zinc-700">
                        {item.centreCode || "-"}
                      </td>

                      {/* 2. Exam Centre Name */}
                      <td className="py-3.5 px-4 sm:px-6 align-middle font-bold text-zinc-900 tracking-tight">
                        {item.centreName || "-"}
                      </td>

                      {/* 3. District */}
                      <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap align-middle text-zinc-600 font-medium">
                        {item.district || item.city || "-"}
                      </td>

                      {/* 4. State */}
                      <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap align-middle text-zinc-600 font-medium">
                        {item.state || "-"}
                      </td>

                      {/* 5. AMP Observer: Plain text, no green dot */}
                      <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap align-middle font-medium text-zinc-800">
                        {item.ampObserver && item.ampObserver !== "-" ? (
                          item.ampObserver
                        ) : (
                          <span className="text-zinc-400 font-normal italic">To be appointed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer with Pagination Controls */}
          <div className="px-5 py-3.5 bg-[#FAF8F5] border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-600">
            <div>
              Showing <span className="font-bold text-zinc-900">{centres.length ? (page - 1) * pagination.limit + 1 : 0}</span> to{" "}
              <span className="font-bold text-zinc-900">{Math.min(page * pagination.limit, pagination.totalRecords)}</span> of{" "}
              <span className="font-bold text-zinc-900">{pagination.totalRecords}</span> entries
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors cursor-pointer"
                >
                  Previous
                </button>

                <div className="px-3 py-1 text-xs font-bold text-zinc-800 bg-white border border-zinc-200 rounded-lg shadow-2xs">
                  Page {page} of {pagination.totalPages}
                </div>

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page >= pagination.totalPages}
                  className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

      </main>

      <Footer hidePreFooter={true} />
    </div>
  );
}

