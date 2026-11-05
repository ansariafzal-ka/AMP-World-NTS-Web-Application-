import React from "react";
import AdminExamCentreMaster from "@/components/admin/exam-centres/AdminExamCentreMaster";

export const metadata = {
  title: "Exam Centre Operations | AMP Admin Portal",
  description: "Manage AMP NTS exam centre operations, OMR tracking, and attendance sheets.",
};

export default function AdminExamCentreOperationsPage() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] font-sans antialiased">
      <AdminExamCentreMaster />
    </div>
  );
}
