import ExcelJS from "exceljs";

export interface AttendanceRecordStudent {
  srNo: number;
  studentId: number;
  candidateName: string;
  phoneNumber: string;
  category: string;
  currentClass: string;
  gender: string;
  aadhaarNo: string;
  hallTicketNo: string;
  attendanceStatus: "PRESENT" | "ABSENT" | "NOT MARKED";
  markedBy: string;
  markedAt: string;
}

export interface AttendanceRecordCentre {
  centreCode: string;
  centreName: string;
  institutionName?: string;
  address?: string;
  pincode?: string;
  capacity?: number;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
}

export interface AttendanceRecordSummary {
  totalAllotted: number;
  presentCount: number;
  absentCount: number;
  notMarkedCount: number;
  turnoutPercentage: string;
}

export interface AttendanceExcelData {
  centre: AttendanceRecordCentre;
  summary: AttendanceRecordSummary;
  students: AttendanceRecordStudent[];
}

export async function generateAttendanceExcel(data: AttendanceExcelData): Promise<void> {
  const { centre, summary, students } = data;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Association of Muslim Professionals (AMP)";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Attendance", {
    views: [{ showGridLines: true }],
  });

  const centreDisplayName = centre.centreName || centre.institutionName || "Exam Centre";
  const nowStr = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  // 1. Row 1: Merged Title Info Bar (exactly matches the master export style)
  const titleText = `AMP NTS - Exam Centre Attendance Roster | Centre: [${centre.centreCode}] ${centreDisplayName} | Generated: ${nowStr} | Total: ${summary.totalAllotted}`;
  const row1 = worksheet.addRow([titleText]);
  worksheet.mergeCells("A1:I1");
  row1.height = 22;
  row1.getCell(1).font = {
    name: "Calibri",
    size: 10,
    italic: true,
    color: { argb: "FF333333" },
  };
  row1.getCell(1).alignment = { vertical: "middle", horizontal: "left" };

  // 2. Row 2: Dark Maroon / Red Header Row (#610D17)
  const headers = [
    "Sr No",
    "Roll / Hall Ticket No",
    "Student Name",
    "Class",
    "Gender",
    "Category",
    "Attendance Status",
    "Marked By",
    "Marked Timestamp",
  ];
  const headerRow = worksheet.addRow(headers);
  headerRow.height = 26;

  headerRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF610D17" }, // Brand Maroon
    };
    cell.font = {
      name: "Calibri",
      bold: true,
      color: { argb: "FFFFFFFF" }, // White bold text
      size: 11,
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: "center",
      wrapText: false,
    };
    cell.border = {
      top: { style: "thin", color: { argb: "FF4A0A11" } },
      left: { style: "thin", color: { argb: "FF4A0A11" } },
      bottom: { style: "medium", color: { argb: "FF30050A" } },
      right: { style: "thin", color: { argb: "FF4A0A11" } },
    };
  });

  // 3. Row 3 onwards: Student Data Rows
  students.forEach((s) => {
    const dataRow = worksheet.addRow([
      s.srNo,
      s.hallTicketNo,
      s.candidateName,
      s.currentClass,
      s.gender || "Unspecified",
      s.category,
      s.attendanceStatus,
      s.markedBy || "-",
      s.markedAt || "-",
    ]);

    dataRow.height = 20;

    dataRow.eachCell((cell, colNumber) => {
      // Clean thin borders
      cell.border = {
        top: { style: "thin", color: { argb: "FFE5E7EB" } },
        left: { style: "thin", color: { argb: "FFE5E7EB" } },
        bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
        right: { style: "thin", color: { argb: "FFE5E7EB" } },
      };

      // Font
      cell.font = {
        name: "Calibri",
        size: 10,
        color: { argb: "FF111827" },
      };

      // Alignment
      if (colNumber === 1) {
        // Sr No -> Center
        cell.alignment = { vertical: "middle", horizontal: "center" };
      } else if (colNumber === 4 || colNumber === 5 || colNumber === 7) {
        // Class, Gender, Attendance Status -> Center
        cell.alignment = { vertical: "middle", horizontal: "center" };
      } else {
        cell.alignment = { vertical: "middle", horizontal: "left" };
      }

      // Attendance Status Color Highlighting
      if (colNumber === 7) {
        if (s.attendanceStatus === "PRESENT") {
          cell.font = { name: "Calibri", bold: true, color: { argb: "FF047857" }, size: 10 };
        } else if (s.attendanceStatus === "ABSENT") {
          cell.font = { name: "Calibri", bold: true, color: { argb: "FFB91C1C" }, size: 10 };
        } else {
          cell.font = { name: "Calibri", color: { argb: "FF6B7280" }, size: 10 };
        }
      }
    });
  });

  // 4. Precise Column Widths
  worksheet.columns = [
    { width: 8 },  // Sr No
    { width: 22 }, // Roll / Hall Ticket No
    { width: 30 }, // Student Name
    { width: 14 }, // Class
    { width: 14 }, // Gender
    { width: 20 }, // Category
    { width: 20 }, // Attendance Status
    { width: 24 }, // Marked By
    { width: 26 }, // Marked Timestamp
  ];

  // 5. Excel AutoFilter on Row 2
  worksheet.autoFilter = {
    from: "A2",
    to: `I${students.length + 2}`,
  };

  // 6. Trigger Browser File Download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const safeCode = (centre.centreCode || "CENTRE").replace(/[^a-zA-Z0-9_-]/g, "_");
  a.download = `Attendance_${safeCode}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
