import React, { useState } from "react";
import { Upload, X, Check, FileCheck, HelpCircle, FileText, AlertCircle, Loader, ArrowRight } from "lucide-react";

interface BulkImporterProps {
  onImport: (students: Array<{ fullName: string; department: string; role: string; email?: string; phone?: string; photo?: string; signature?: string }>) => Promise<boolean>;
  onCancel: () => void;
  departments: string[];
}

// Robust CSV cell parser handling commas inside quotes
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' || char === "'") {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim().replace(/^["']|["']$/g, ""));
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim().replace(/^["']|["']$/g, ""));
  return result;
}

export const BulkImporter: React.FC<BulkImporterProps> = ({
  onImport,
  onCancel,
  departments
}) => {
  const [csvText, setCsvText] = useState("");
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [importStatus, setImportStatus] = useState<"edit" | "preview" | "done">("edit");
  const [errorMsg, setErrorMsg] = useState("");
  const [isCommiting, setIsCommiting] = useState(false);
  const [commitError, setCommitError] = useState("");

  const sampleTemplate = `Full Name,Department,Role,Email,Phone,Photo,Signature
Jane Doe,Computer Science & Engineering,student,jane.doe@edu.in,+91 9111222333,https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150,"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='150' height='60' viewBox='0 0 150 60'><path d='M 10 40 Q 30 15 50 35 T 90 20 T 130 30' fill='none' stroke='%2310b981' stroke-width='2.5'/><text x='10' y='55' font-family='cursive' font-size='11' fill='%2364748b'>Jane Doe</text></svg>"
Prof. Henry Jones,Mechanical Engineering,faculty,henry.jones@edu.in,+91 9222333444,https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150,"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='150' height='60' viewBox='0 0 150 60'><path d='M 12 42 Q 32 10 60 40 T 110 25 T 140 32' fill='none' stroke='%233b82f6' stroke-width='2.5'/><text x='12' y='55' font-family='cursive' font-size='11' fill='%2364748b'>Prof. Henry Jones</text></svg>"
Clara Barton,Civil Engineering,staff,clara.barton@edu.in,+91 9333444555,https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150,"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='150' height='60' viewBox='0 0 150 60'><path d='M 15 35 Q 35 15 55 35 T 100 20 T 135 30' fill='none' stroke='%23ef4444' stroke-width='2.5'/><text x='15' y='55' font-family='cursive' font-size='11' fill='%2364748b'>Clara Barton</text></svg>"`;

  const loadSample = () => {
    setCsvText(sampleTemplate);
    setErrorMsg("");
  };

  // CSV text parsing helper with Excel BOM protection and flexible headers
  const handleParse = () => {
    setErrorMsg("");
    if (!csvText.trim()) {
      setErrorMsg("Please provide some CSV text content first.");
      return;
    }

    try {
      // Strip UTF-8 BOM if present (\uFEFF)
      const cleanCsv = csvText.replace(/^\uFEFF/, "").trim();
      const lines = cleanCsv.split(/\r?\n/);
      if (lines.length < 2) {
        setErrorMsg("CSV must contain at least a header row and one student data row.");
        return;
      }

      // Parse headers safely
      const rawHeaders = parseCSVLine(lines[0]);
      const headersMap = rawHeaders.map((header) => {
        const normalized = header.toLowerCase().trim().replace(/[\"\']/g, "");
        if (normalized.includes("name") || normalized === "fullname" || normalized === "student name") {
          return "fullName";
        } else if (normalized.includes("dept") || normalized === "department" || normalized.includes("branch")) {
          return "department";
        } else if (normalized.includes("role")) {
          return "role";
        } else if (normalized.includes("mail") || normalized === "email id") {
          return "email";
        } else if (normalized.includes("phone") || normalized.includes("mobile") || normalized.includes("contact")) {
          return "phone";
        } else if (normalized.includes("photo") || normalized === "pic" || normalized === "image" || normalized === "avatar") {
          return "photo";
        } else if (normalized.includes("signature") || normalized === "sig" || normalized === "sign") {
          return "signature";
        }
        return normalized;
      });

      // Basic header verification checking
      if (!headersMap.includes("fullName")) {
        setErrorMsg("CSV column labels must include a name field (e.g., 'Full Name' or 'Name').");
        return;
      }
      if (!headersMap.includes("department")) {
        setErrorMsg("CSV column labels must include a department field (e.g., 'Department' or 'Dept').");
        return;
      }

      const rows: any[] = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const cells = parseCSVLine(line);
        const rowObj: any = {};
        
        headersMap.forEach((fieldName, idx) => {
          rowObj[fieldName] = cells[idx] || "";
        });

        // Validation parsing check inline
        if (rowObj.fullName && rowObj.department) {
          rowObj.role = rowObj.role ? rowObj.role.toLowerCase() : "student";
          if (!["student", "faculty", "staff"].includes(rowObj.role)) {
            rowObj.role = "student"; // Default fallback
          }
          rows.push(rowObj);
        }
      }

      if (rows.length === 0) {
        setErrorMsg("Parsing complete, but 0 valid records matching Name and Department were extracted.");
        return;
      }

      setParsedRows(rows);
      setImportStatus("preview");
    } catch (e) {
      setErrorMsg("Error parsing CSV formatting. Please review the column layouts or download the sample.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleCommit = async () => {
    setIsCommiting(true);
    setCommitError("");
    try {
      const success = await onImport(parsedRows);
      if (success) {
        setImportStatus("done");
      } else {
        setCommitError("The database server rejected the upload records. Check if all required fields are satisfied.");
      }
    } catch (e) {
      setCommitError("Server offline or communication handshake failed during bulk import.");
    } finally {
      setIsCommiting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-md p-6 max-w-3xl mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-800">CSV Bulk Import Portal</h3>
          <p className="text-xs text-slate-500">
            Register scores of student, faculty, and administrative staff cards simultaneously
          </p>
        </div>
        <button
          onClick={onCancel}
          disabled={isCommiting}
          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer disabled:opacity-50"
        >
          <X className="w-5.5 h-5.5" />
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 mb-4 text-xs text-red-700 font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {commitError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 mb-4 text-xs text-red-700 font-bold">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{commitError}</span>
        </div>
      )}

      {/* STEP 1: LOAD / INPUT CSV */}
      {importStatus === "edit" && (
        <div className="space-y-4">
          <div className="bg-slate-50 border border-slate-150 rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <span className="font-bold text-slate-700 block uppercase tracking-wide">Supported CSV Headers (Case Insensitive):</span>
              <ul className="list-disc list-inside space-y-1 text-slate-500 font-semibold">
                <li><code className="text-blue-600 bg-blue-50 px-1 py-0.5 rounded font-mono">Full Name</code> <span className="text-slate-450">(or "Name")</span></li>
                <li><code className="text-blue-600 bg-blue-50 px-1 py-0.5 rounded font-mono">Department</code> <span className="text-slate-450">(or "Dept")</span></li>
                <li><code className="text-blue-400 bg-slate-100 px-1 py-0.5 rounded font-mono">Role</code> <span className="text-slate-400">(student, faculty, or staff)</span></li>
                <li><code className="text-blue-400 bg-slate-100 px-1 py-0.5 rounded font-mono">Email</code> / <code className="text-blue-400 bg-slate-100 px-1 py-0.5 rounded font-mono">Phone</code></li>
                <li>
                  <code className="text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded font-mono animate-pulse">Photo</code>
                  <span className="text-slate-500 ml-1">(URL or Base64 String)</span>
                </li>
                <li>
                  <code className="text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded font-mono animate-pulse">Signature</code>
                  <span className="text-slate-500 ml-1">(URL or SVG/Base64)</span>
                </li>
              </ul>
            </div>
            <div className="space-y-2.5 flex flex-col justify-between items-start">
              <div>
                <span className="font-bold text-slate-700 block uppercase tracking-wide font-mono">Visual Automation Loader:</span>
                <p className="text-slate-500 leading-normal mt-1 font-medium text-[11px]">
                  BOM stripping is cleaned. Inline photos and official base-signed graphics are embedded straight to the printable layout templates automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={loadSample}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer underline"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Pre-fill Sample Templates with Photos & Signatures</span>
              </button>
            </div>
          </div>

          {/* Upload Input File option */}
          <div className="flex items-center gap-4 py-2">
            <label className="inline-block px-4 py-2 bg-slate-900 hover:bg-slate-950 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm cursor-pointer transition-all">
              <Upload className="w-3.5 h-3.5 inline mr-1.5" />
              Upload .CSV File
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Or paste columns text content below</span>
          </div>

          <div className="space-y-2">
            <textarea
              className="w-full h-48 p-4 font-mono text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
              placeholder="Full Name,Department,Role,Email,Phone,Photo,Signature&#10;John Doe,Computer Science,student,john@edu.in,+91 9999888777,https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150,data:image/svg+xml;..."
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            ></textarea>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 border rounded-lg text-xs font-semibold hover:bg-slate-50 text-slate-600 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleParse}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm hover:shadow cursor-pointer transition-all"
            >
              Parse & Review
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: PREVIEW PARSING */}
      {importStatus === "preview" && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-150 p-3.5 rounded-lg text-xs text-emerald-850 flex items-center justify-between">
            <span className="flex items-center gap-2 font-semibold">
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Parsed <strong>{parsedRows.length}</strong> valid profiles successfully. Check the composite grid preview below:</span>
            </span>
          </div>

          <div className="border border-slate-100 rounded-lg overflow-x-auto max-h-[16rem]">
            <table className="w-full table-auto border-fold text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Photo</th>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Contact</th>
                  <th className="py-2.5 px-3">Signature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {parsedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2 px-3">
                      {row.photo ? (
                        <img
                          src={row.photo}
                          alt={row.fullName}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full border border-slate-200 object-cover bg-slate-50"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-[9px] bg-slate-50 text-slate-400 font-bold font-mono">
                          N/A
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <div className="font-semibold text-slate-800">{row.fullName}</div>
                    </td>
                    <td className="py-2 px-3 text-slate-600 text-[11px] font-medium">{row.department}</td>
                    <td className="py-2 px-3">
                      <span className="uppercase text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {row.role}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-[11px]">
                      <div className="text-slate-700 font-medium">{row.email || "--"}</div>
                      <div className="text-slate-400 font-mono text-[10px]">{row.phone || ""}</div>
                    </td>
                    <td className="py-2 px-3">
                      {row.signature ? (
                        <img
                          src={row.signature}
                          alt="Signature"
                          referrerPolicy="no-referrer"
                          className="h-7 max-w-[80px] object-contain border border-dashed border-slate-200 p-0.5 rounded bg-slate-50/50"
                        />
                      ) : (
                        <span className="text-slate-400 text-[10px] font-mono">Placeholder</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center pt-3 border-t">
            <button
              onClick={() => setImportStatus("edit")}
              disabled={isCommiting}
              className="px-4 py-2 border rounded-lg text-xs font-semibold hover:bg-slate-100 text-slate-600 transition-all cursor-pointer disabled:opacity-50"
            >
              Back to Input
            </button>
            <button
              onClick={handleCommit}
              disabled={isCommiting}
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow cursor-pointer transition-all flex items-center gap-2 disabled:bg-emerald-450"
            >
              {isCommiting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>Saving to DB...</span>
                </>
              ) : (
                <span>Commit & Import Registered</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: SUCCESS STATE */}
      {importStatus === "done" && (
        <div className="py-8 text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 bg-emerald-100 border-2 border-emerald-300 rounded-full flex items-center justify-center mx-auto shadow-inner text-emerald-600">
            <FileCheck className="w-8 h-8 font-extrabold" />
          </div>
          
          <div className="space-y-2">
            <h4 className="text-xl font-extrabold text-slate-800">Database Synchronization Complete!</h4>
            <p className="text-slate-500 text-sm max-w-md mx-auto font-medium">
              We have successfully committed and synchronized all <strong>{parsedRows.length}</strong> profiles with the secure database server.
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl border p-4 max-w-md mx-auto text-left text-xs text-slate-600 space-y-2.5">
            <p className="font-bold text-slate-700 tracking-wide uppercase border-b pb-1.5 flex justify-between">
              <span>Import Summary Reports</span>
              <span className="text-[10px] px-1.5 bg-emerald-150 text-emerald-800 rounded font-normal font-mono">STATUS: SUCCESS</span>
            </p>
            <div className="flex justify-between font-medium">
              <span>Records Registered:</span>
              <strong className="text-slate-900 font-bold font-mono">{parsedRows.length} Profiles</strong>
            </div>
            <div className="flex justify-between font-medium">
              <span>QR Authentication Codes Compiled:</span>
              <strong className="text-slate-900 font-bold font-mono">{parsedRows.length} SHA-256 USNs</strong>
            </div>
            <div className="flex justify-between font-medium">
              <span>Starting ID Status:</span>
              <strong className="text-emerald-650 font-bold font-mono">Approved</strong>
            </div>
          </div>

          <button
            onClick={onCancel}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow hover:shadow-md cursor-pointer transition-all"
          >
            <span>Exit to Credential Registry</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
