import React, { useState } from "react";
import { Student, IDStatus, Role } from "../types";
import { Search, SlidersHorizontal, Check, X, ShieldAlert, BadgeCheck, FileCheck, Edit3, Trash2, UserPlus, Eye, Printer, FileSpreadsheet } from "lucide-react";

interface StudentManagerProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onBulkDelete: (ids: string[]) => void;
  onStatusChange: (id: string, status: IDStatus) => void;
  onBulkApprove: (ids: string[]) => void;
  onBulkPrint: (ids: string[]) => void;
  departments: string[];
}

export const StudentManager: React.FC<StudentManagerProps> = ({
  students,
  onSelectStudent,
  onEditStudent,
  onDeleteStudent,
  onBulkDelete,
  onStatusChange,
  onBulkApprove,
  onBulkPrint,
  departments
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmModal, setConfirmModal] = useState<{
    type: "single-delete" | "bulk-delete" | "bulk-approve";
    title: string;
    message: string;
    action: () => void;
  } | null>(null);

  // Filtering records on frontend dynamically or via props
  const filteredStudents = students.filter(student => {
    const matchesSearch = searchTerm === "" || 
      student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.usn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDept = selectedDept === "" || student.department === selectedDept;
    const matchesStatus = selectedStatus === "" || student.status === selectedStatus;
    const matchesRole = selectedRole === "" || student.role === selectedRole;

    return matchesSearch && matchesDept && matchesStatus && matchesRole;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredStudents.map(s => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(item => item !== id));
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedDept("");
    setSelectedStatus("");
    setSelectedRole("");
    setSelectedIds([]);
  };

  const handleExportCSV = () => {
    if (filteredStudents.length === 0) return;
    
    // Headers matching student profile schema attributes
    const headers = ["USN", "Full Name", "Department", "Role", "Email", "Phone", "Status", "Date Registered"];
    
    const rows = filteredStudents.map(student => {
      const fields = [
        student.usn,
        student.fullName,
        student.department,
        student.role,
        student.email,
        student.phone,
        student.status,
        student.createdAt
      ];
      return fields
        .map(field => {
          const val = field ? String(field) : "";
          const escaped = val.replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(",");
    });
    
    const csvString = [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `Student_Registry_Export_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status: IDStatus) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Rejected":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "Pending":
      default:
        return "bg-amber-100 text-amber-800 border-amber-200";
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
      
      {/* Top filter section */}
      <div className="p-5 border-b border-slate-100 bg-slate-50/50 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Credential Registry</h3>
            <p className="text-xs text-slate-500">Query and execute administrative bulk approvals across student records</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {/* Download/Export currently filtered list as CSV */}
            <button
              id="export-csv-btn"
              onClick={handleExportCSV}
              disabled={filteredStudents.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 disabled:opacity-45 disabled:hover:bg-white disabled:cursor-not-allowed rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm select-none"
              title="Download currently filtered list of student profiles as structured CSV file"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Export CSV ({filteredStudents.length})</span>
            </button>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 animate-fade-in border-l border-slate-200 pl-2">
                <span className="text-xs font-bold text-slate-500 bg-slate-200 px-2.5 py-1 rounded-md">
                  {selectedIds.length} Selected
                </span>
                <button
                  onClick={() => {
                    onBulkPrint(selectedIds);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-all cursor-pointer shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Bulk Print</span>
                </button>
                <button
                  onClick={() => {
                    setConfirmModal({
                      type: "bulk-approve",
                      title: "Bulk Approve Confirmation",
                      message: `Are you sure you want to approve all ${selectedIds.length} selected student records? This will authorize their ID templates on-the-fly.`,
                      action: () => {
                        onBulkApprove(selectedIds);
                        setSelectedIds([]);
                      }
                    });
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-all cursor-pointer shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Bulk Approve</span>
                </button>
                <button
                  onClick={() => {
                    setConfirmModal({
                      type: "bulk-delete",
                      title: "CRITICAL MASS DELETION WARNING",
                      message: `Are you absolutely sure you want to delete all ${selectedIds.length} selected records permanently? This cannot be undone, and associated assets will be purged.`,
                      action: () => {
                        onBulkDelete(selectedIds);
                        setSelectedIds([]);
                      }
                    });
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-all cursor-pointer shadow-sm"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Bulk Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filters and Inputs Group */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Name, USN, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            />
          </div>

          {/* Department Filter */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Departments</option>
            {departments.map((dept, idx) => (
              <option key={idx} value={dept}>{dept}</option>
            ))}
          </select>

          {/* Role Filter */}
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="staff">Staff Office</option>
          </select>

          {/* Verification Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Reset button */}
          <button
            onClick={clearFilters}
            className="w-full px-3 py-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Actual Data Table */}
      <div className="overflow-x-auto w-full">
        <table className="w-full table-auto border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 font-bold text-[10px] uppercase tracking-wider">
              {/* Checkbox Column */}
              <th className="py-4 pl-5 pr-2 w-10 text-center">
                <input
                  type="checkbox"
                  checked={filteredStudents.length > 0 && selectedIds.length === filteredStudents.length}
                  onChange={handleSelectAll}
                  className="rounded border-slate-300 focus:ring-blue-500 h-4 w-4 text-blue-600"
                />
              </th>
              <th className="py-4 px-4">Profile</th>
              <th className="py-4 px-4">USN / ID</th>
              <th className="py-4 px-4">Department & Role</th>
              <th className="py-4 px-4 text-center">ID Status</th>
              <th className="py-4 pr-5 text-right w-52">Action Steps</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-400 text-xs font-medium">
                  No registered active profiles found mismatching criteria filters.
                </td>
              </tr>
             ) : (
              filteredStudents.map((student, index) => {
                const isChecked = selectedIds.includes(student.id);
                return (
                  <tr 
                    key={`${student.id}-${student.usn}-${index}`} 
                    className={`hover:bg-slate-50/50 transition-colors ${isChecked ? "bg-blue-50/20" : ""}`}
                  >
                    {/* Checkbox */}
                    <td className="py-3.5 pl-5 pr-2 text-center">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => handleSelectRow(student.id, e.target.checked)}
                        className="rounded border-slate-300 focus:ring-blue-500 h-4 w-4 text-blue-600"
                      />
                    </td>

                    {/* Profile */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.photoPath}
                          alt={student.fullName}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 bg-slate-50"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-800 leading-normal line-clamp-1">{student.fullName}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{student.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* USN / ID */}
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-700">
                      {student.usn}
                    </td>

                    {/* Department & Role */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-slate-700 line-clamp-1">{student.department}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-0.5">{student.role}</span>
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(student.status)}`}>
                        {student.status}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 pr-5 text-right w-52">
                      <div className="flex items-center justify-end gap-2">
                        {/* Quick toggle review states */}
                        {student.status === "Pending" && (
                          <>
                            <button
                              onClick={() => onStatusChange(student.id, "Approved")}
                              title="Approve ID Card"
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-md transition-all cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onStatusChange(student.id, "Rejected")}
                              title="Reject Layout"
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded-md transition-all cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}

                        {student.status !== "Pending" && (
                          <button
                            onClick={() => onStatusChange(student.id, "Pending")}
                            title="Reset status back to Pending"
                            className="text-[10px] font-bold text-slate-400 hover:text-slate-700 border hover:bg-slate-50 px-1.5 py-0.5 rounded transition-all cursor-pointer"
                          >
                            Reset
                          </button>
                        )}

                        {/* View Preview (Automatic Generation triggers) */}
                        <button
                          onClick={() => onSelectStudent(student)}
                          title="Generate & View ID Card"
                          className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-md transition-all cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Layout</span>
                        </button>

                        {/* Edit profile metadata */}
                        <button
                          onClick={() => onEditStudent(student)}
                          title="Edit student profile details"
                          className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 rounded-md transition-all cursor-pointer border border-slate-200"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete single profile */}
                        <button
                          onClick={() => {
                            setConfirmModal({
                              type: "single-delete",
                              title: "Delete Profile Record",
                              message: `Are you absolutely sure you want to delete the ID card registration for "${student.fullName}"? This is permanent.`,
                              action: () => onDeleteStudent(student.id)
                            });
                          }}
                          title="Delete profile record"
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-md transition-all cursor-pointer border border-red-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-250 rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-full ${
                confirmModal.type.includes("delete") ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
              }`}>
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">
                  {confirmModal.title}
                </h3>
                <p className="text-[11px] text-slate-500 leading-normal font-medium">
                  {confirmModal.message}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-3 py-1.5 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  confirmModal.action();
                  setConfirmModal(null);
                }}
                className={`px-3 py-1.5 text-white rounded-lg text-xs font-bold shadow-sm cursor-pointer ${
                  confirmModal.type.includes("delete") 
                    ? "bg-red-600 hover:bg-red-700" 
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
