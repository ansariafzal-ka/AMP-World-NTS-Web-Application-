import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface AttendanceSheetCentreInfo {
  centreCode: string;
  centreName: string;
  spocName: string;
  totalAllotted: number;
}

export interface AttendanceSheetStudentItem {
  srNo?: number;
  studentId?: number;
  candidateName: string;
  phoneNumber?: string;
  category?: string;
  currentClass: string;
  aadhaarNo?: string;
  hallTicketNo?: string;
}

export interface AttendanceSheetData {
  centre: AttendanceSheetCentreInfo;
  students: AttendanceSheetStudentItem[];
}

/**
 * Helper to convert an image URL into a base64 Data URL for jsPDF
 */
function getImageDataUrl(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      return resolve(null);
    }
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Sorts students strictly by class:
 * 8th -> 9th -> 10th -> Junior / Intermediate (11th, 12th) -> Senior / Degree Colleges
 */
function sortStudentsByClass(students: AttendanceSheetStudentItem[]): AttendanceSheetStudentItem[] {
  const getClassRank = (rawClass: string = ""): number => {
    const c = rawClass.toLowerCase().trim();
    if (c === "8" || c.includes("8th") || c.includes("viii")) return 1;
    if (c === "9" || c.includes("9th") || c.includes("ix")) return 2;
    if (c === "10" || c.includes("10th") || c.includes("x")) return 3;
    if (c === "11" || c.includes("11th") || c.includes("xi") || c.includes("jr") || c.includes("junior")) return 4;
    if (c === "12" || c.includes("12th") || c.includes("xii") || c.includes("intermediate")) return 5;
    if (c.includes("degree") || c.includes("senior") || c.includes("first") || c.includes("second") || c.includes("third") || c.includes("fourth")) return 6;
    return 7;
  };

  return [...students].sort((a, b) => {
    const rankDiff = getClassRank(a.currentClass) - getClassRank(b.currentClass);
    if (rankDiff !== 0) return rankDiff;

    // Secondary sort by Hall Ticket Number, then Candidate Name
    const htA = String(a.hallTicketNo || "").trim();
    const htB = String(b.hallTicketNo || "").trim();
    if (htA && htB) return htA.localeCompare(htB, undefined, { numeric: true });

    return String(a.candidateName || "").localeCompare(String(b.candidateName || ""));
  });
}

/**
 * Generates and downloads the Official Offline Attendance Sheet PDF
 * matching the template layout.
 */
export async function generateAttendanceSheetPdf(data: AttendanceSheetData): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 10;
  const contentWidth = pageWidth - margin * 2; // 190mm

  // 1. Load Logos
  const [ampLogo, ntsLogo] = await Promise.all([
    getImageDataUrl("/amp_Logo.png"),
    getImageDataUrl("/nts-logo-2026.webp"),
  ]);

  // Header positioning
  const headerTopY = 8;

  // 1. Draw AMP Logo (Left) - Intrinsic Aspect Ratio: 6.85:1 (1740x254)
  const ampLogoWidth = 68;
  const ampLogoHeight = ampLogoWidth / 6.85; // ~9.93mm
  const ampLogoY = headerTopY + 3;

  if (ampLogo) {
    try {
      doc.addImage(ampLogo, "PNG", margin, ampLogoY, ampLogoWidth, ampLogoHeight);
    } catch {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(30, 30, 30);
      doc.text("ASSOCIATION OF MUSLIM PROFESSIONALS", margin, ampLogoY + 6);
    }
  } else {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(30, 30, 30);
    doc.text("ASSOCIATION OF MUSLIM PROFESSIONALS", margin, ampLogoY + 6);
  }

  // 2. Draw NTS Logo / Badge (Right) - Intrinsic Aspect Ratio: 0.83:1 (943x1136)
  const ntsLogoHeight = 18;
  const ntsLogoWidth = ntsLogoHeight * 0.83; // ~14.94mm
  const ntsLogoX = pageWidth - margin - ntsLogoWidth;
  const ntsLogoY = headerTopY;

  if (ntsLogo) {
    try {
      doc.addImage(ntsLogo, "PNG", ntsLogoX, ntsLogoY, ntsLogoWidth, ntsLogoHeight);
    } catch {
      doc.setFillColor(61, 12, 19);
      doc.roundedRect(ntsLogoX, ntsLogoY, ntsLogoWidth, ntsLogoHeight, 1, 1, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(6.5);
      doc.setFont("helvetica", "bold");
      doc.text("NATIONAL", ntsLogoX + ntsLogoWidth / 2, ntsLogoY + 5, { align: "center" });
      doc.text("TALENT", ntsLogoX + ntsLogoWidth / 2, ntsLogoY + 9, { align: "center" });
      doc.text("SEARCH", ntsLogoX + ntsLogoWidth / 2, ntsLogoY + 13, { align: "center" });
      doc.text("2026", ntsLogoX + ntsLogoWidth / 2, ntsLogoY + 16.5, { align: "center" });
    }
  } else {
    doc.setFillColor(61, 12, 19);
    doc.roundedRect(ntsLogoX, ntsLogoY, ntsLogoWidth, ntsLogoHeight, 1, 1, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6.5);
    doc.setFont("helvetica", "bold");
    doc.text("NATIONAL", ntsLogoX + ntsLogoWidth / 2, ntsLogoY + 5, { align: "center" });
    doc.text("TALENT", ntsLogoX + ntsLogoWidth / 2, ntsLogoY + 9, { align: "center" });
    doc.text("SEARCH", ntsLogoX + ntsLogoWidth / 2, ntsLogoY + 13, { align: "center" });
    doc.text("2026", ntsLogoX + ntsLogoWidth / 2, ntsLogoY + 16.5, { align: "center" });
  }

  // Date line
  const dateLineY = headerTopY + ntsLogoHeight + 3.5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 15, 15);
  doc.text("Date : Saturday, 19th December 2026", margin, dateLineY);

  const summaryTableStartY = dateLineY + 2.5;

  // 2. Exam Centre Summary Box (Top Table)
  const centre = data.centre || {
    centreCode: "",
    centreName: "",
    spocName: "",
    totalAllotted: 0,
  };

  const summaryTableBody = [
    [
      {
        content: "Attendance Sheet of AMP National Talent Search 2026",
        colSpan: 4,
        styles: {
          halign: "center" as const,
          fontStyle: "bold" as const,
          fontSize: 9.5,
          fillColor: [248, 248, 248] as [number, number, number],
          textColor: [10, 10, 10] as [number, number, number],
          cellPadding: 2,
        },
      },
    ],
    [
      { content: "Exam Centre Name", styles: { fontStyle: "bold" as const, cellWidth: 42 } },
      { content: centre.centreName || "-", styles: { cellWidth: 53 } },
      { content: "Exam Centre Code", styles: { fontStyle: "bold" as const, cellWidth: 45 } },
      { content: centre.centreCode || "-", styles: { cellWidth: 50, fontStyle: "bold" as const } },
    ],
    [
      { content: "SPOC Name", styles: { fontStyle: "bold" as const } },
      { content: centre.spocName || "-" },
      { content: "Invigilator Name", styles: { fontStyle: "bold" as const } },
      { content: "" }, // Blank for on-site manual entry
    ],
    [
      { content: "Number of Candidates Allotted", styles: { fontStyle: "bold" as const } },
      { content: String(centre.totalAllotted ?? data.students.length) },
      { content: "Number of Candidates Present", styles: { fontStyle: "bold" as const } },
      { content: "" }, // Blank for on-site manual entry
    ],
  ];

  autoTable(doc, {
    startY: summaryTableStartY,
    margin: { left: margin, right: margin },
    body: summaryTableBody,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8,
      textColor: [20, 20, 20],
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      cellPadding: 2,
      valign: "middle",
    },
  });

  const lastTableY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY || summaryTableStartY + 25;
  const studentTableStartY = lastTableY + 2;

  // 3. Student Roster Table
  const sortedStudents = sortStudentsByClass(data.students || []);

  const studentTableHead = [
    [
      "Sr. No.",
      "Name of the Candidate",
      "Phone Number",
      "Category",
      "Current Class",
      "Aadhaar No.",
      "Hall Ticket No.",
      "Student Signature",
    ],
  ];

  const studentTableBody = sortedStudents.map((st, idx) => {
    let formattedCategory = st.category || "School";
    if (formattedCategory.includes("Junior College")) {
      formattedCategory = "Junior College";
    }

    return [
      String(idx + 1),
      st.candidateName || "",
      st.phoneNumber || "",
      formattedCategory,
      st.currentClass || "",
      st.aadhaarNo || "",
      st.hallTicketNo || "",
      "", // Student Signature is blank for physical signature
    ];
  });

  autoTable(doc, {
    startY: studentTableStartY,
    margin: { left: margin, right: margin, bottom: 48 },
    head: studentTableHead,
    body: studentTableBody,
    theme: "grid",
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [10, 10, 10],
      fontStyle: "bold",
      fontSize: 8,
      halign: "center",
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      cellPadding: 2,
    },
    styles: {
      font: "helvetica",
      fontSize: 8,
      textColor: [20, 20, 20],
      lineColor: [0, 0, 0],
      lineWidth: 0.25,
      valign: "middle",
      cellPadding: 2.5, // Adequate height for signature
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 12 }, // Sr. No.
      1: { halign: "left", cellWidth: 42 },   // Name
      2: { halign: "center", cellWidth: 23 }, // Phone Number
      3: { halign: "center", cellWidth: 21 }, // Category
      4: { halign: "center", cellWidth: 19 }, // Current Class
      5: { halign: "center", cellWidth: 26 }, // Aadhaar No.
      6: { halign: "center", cellWidth: 24 }, // Hall Ticket No.
      7: { halign: "center", cellWidth: 23 }, // Signature (blank)
    },
    pageBreak: "auto",
  });

  const pageHeight = doc.internal.pageSize.getHeight();
  const totalPages = doc.getNumberOfPages();
  const stampCenterX = pageWidth - margin - 30;
  const stampBlockY = pageHeight - 16;

  // 4. Render Stamp & Signature block and Footer on all pages
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Exam Centre Stamp & Signature Block (Bottom Right on every page)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(20, 20, 20);
    doc.text("Exam Centre", stampCenterX, stampBlockY, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(50, 50, 50);
    doc.text("College Stamp &", stampCenterX, stampBlockY + 3.8, { align: "center" });
    doc.text("Authority Signatory", stampCenterX, stampBlockY + 7.2, { align: "center" });

    // Center copyright
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(50, 50, 50);
    doc.text("\u00A9 2026 - AMP World", pageWidth / 2, pageHeight - 4.5, { align: "center" });

    // Page number
    const pageStr = `Page ${i} of ${totalPages}`;
    doc.setFontSize(7);
    doc.setTextColor(110, 110, 110);
    doc.text(pageStr, pageWidth - margin, pageHeight - 4.5, { align: "right" });
  }

  // 6. Trigger download
  const cleanCentreCode = (centre.centreCode || "CENTRE").replace(/[^a-zA-Z0-9-_]/g, "");
  doc.save(`Attendance_Sheet_${cleanCentreCode}.pdf`);
}
