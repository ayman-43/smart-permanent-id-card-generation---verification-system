import React, { useState, useEffect } from "react";
import { Student, Role, IDStatus } from "../types";
import { Upload, X, Save, User, Mail, Phone, BookOpen, AlertCircle, Sparkles } from "lucide-react";

interface AddEditStudentProps {
  student?: Student | null; // Null means we are creating a new record
  onSave: (data: Partial<Student>) => void;
  onCancel: () => void;
  departments: string[];
}

export const AddEditStudent: React.FC<AddEditStudentProps> = ({
  student,
  onSave,
  onCancel,
  departments
}) => {
  const isEdit = !!student;

  // Form states
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [photoBase64, setPhotoBase64] = useState("");
  const [sigType, setSigType] = useState<"text" | "upload">("text");
  const [sigText, setSigText] = useState("");
  const [sigBase64, setSigBase64] = useState("");
  const [status, setStatus] = useState<IDStatus>("Pending");
  const [bloodGroup, setBloodGroup] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [relationType, setRelationType] = useState("S/O");
  const [address, setAddress] = useState("");
  
  // Validation errors
  const [errorMsg, setErrorMsg] = useState("");

  // Initialize fields with existing values when editing
  useEffect(() => {
    if (student) {
      setFullName(student.fullName);
      setDepartment(student.department);
      setRole(student.role);
      setEmail(student.email);
      setPhone(student.phone);
      setPhotoBase64(student.photoPath);
      setBloodGroup(student.bloodGroup || "");
      setGuardianName(student.guardianName || "");
      setRelationType(student.relationType || "S/O");
      setAddress(student.address || "");
      
      // Check if signature is typed svg text or custom upload base64
      if (student.studentSignaturePath.includes("text")) {
        setSigType("text");
        // Try parsing out text or just set default typed
        setSigText(student.fullName);
      } else {
        setSigType("upload");
        setSigBase64(student.studentSignaturePath);
      }
      setStatus(student.status);
    } else {
      // Empty resets for creation
      setFullName("");
      setDepartment(departments[0] || "Computer Science");
      setRole("student");
      setEmail("");
      setPhone("");
      setPhotoBase64("");
      setSigType("text");
      setSigText("");
      setSigBase64("");
      setStatus("Pending");
      setBloodGroup("");
      setGuardianName("");
      setRelationType("S/O");
      setAddress("");
    }
    setErrorMsg("");
  }, [student, departments]);

  // Sync sig text
  useEffect(() => {
    if (!student && fullName && sigText === "") {
      setSigText(fullName);
    }
  }, [fullName, student, sigText]);

  // Handle Photo File Upload & Convert to Base64
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("Profile photo must be smaller than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle Signature Upload & Convert to Base64
  const handleSigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1 * 1024 * 1024) {
      setErrorMsg("Signature file must be smaller than 1MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSigBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Compile Signature based on selection
  const compileSignature = (): string => {
    if (sigType === "text") {
      const name = sigText.trim() || fullName || "Holder Name";
      // Generate clean visual vector SVG representation of typed cursive signature and cleanly URL encode it for compatibility
      const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="60" viewBox="0 0 150 60"><text x="15" y="38" font-family="Brush Script MT, cursive, Georgia, serif" font-size="28" fill="#1e3a8a" font-style="italic">${name}</text></svg>`;
      return `data:image/svg+xml,${encodeURIComponent(svgMarkup)}`;
    }
    return sigBase64;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName.trim()) {
      setErrorMsg("Please provide full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid institution email.");
      return;
    }
    if (!department) {
      setErrorMsg("Please select a department.");
      return;
    }

    const finalSignature = compileSignature();

    onSave({
      fullName: fullName.trim(),
      department,
      role,
      email: email.trim(),
      phone: phone.trim(),
      photoPath: photoBase64,
      studentSignaturePath: finalSignature,
      status,
      bloodGroup: bloodGroup.trim(),
      guardianName: guardianName.trim(),
      relationType,
      address: address.trim()
    });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-md p-6 max-w-2xl mx-auto">
      {/* Form header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-800">
            {isEdit ? "Update Registrant Profile" : "Create New Access Profile"}
          </h3>
          <p className="text-xs text-slate-500">
            Input personal credentials and security assets to compile standard institutional smart ID templates
          </p>
        </div>
        <button
          onClick={onCancel}
          className="p-1.5 hover:bg-slate-100 rounded-lg transition-all text-slate-400 hover:text-slate-600 cursor-pointer"
        >
          <X className="w-5.5 h-5.5" />
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 mb-4 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Profile Image & Signature Asset Splicers row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
          {/* Photos Upload Widget */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              Profile Photo Asset
            </label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0 relative group">
                {photoBase64 ? (
                  <>
                    <img 
                      src={photoBase64} 
                      alt="Profile preview" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoBase64("")}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-all cursor-pointer"
                    >
                      Remove
                    </button>
                  </>
                ) : (
                  <User className="w-8 h-8 text-slate-350" />
                )}
              </div>
              <div className="space-y-1">
                <label className="inline-block px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md text-xs font-semibold text-slate-700 cursor-pointer transition-all">
                  <Upload className="w-3.5 h-3.5 inline mr-1" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
                <p className="text-[10px] text-slate-400">Supported formats: JPEG, PNG, WEBP. Max. 2MB</p>
              </div>
            </div>
          </div>

          {/* Core Signatures picker */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              Holder Signature Insertion
            </label>
            
            <div className="flex gap-2 p-1 bg-slate-100 rounded-lg max-w-[280px]">
              <button
                type="button"
                onClick={() => setSigType("text")}
                className={`flex-1 py-1 text-[10px] uppercase font-bold rounded-md transition-all cursor-pointer ${
                  sigType === "text" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Calligraphy Auto-Sign
              </button>
              <button
                type="button"
                onClick={() => setSigType("upload")}
                className={`flex-1 py-1 text-[10px] uppercase font-bold rounded-md transition-all cursor-pointer ${
                  sigType === "upload" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Upload Signature Image
              </button>
            </div>

            {sigType === "text" ? (
              <div className="space-y-1">
                <input
                  type="text"
                  placeholder="Type signature name (e.g., Sarah Connor)"
                  value={sigText}
                  onChange={(e) => setSigText(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-white"
                />
                <p className="text-[10px] text-slate-400">Instantly builds a vector cursive SVG signature from holder's name.</p>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-24 h-11 rounded-lg bg-slate-50 border border-dashed border-slate-250 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
                  {sigBase64 ? (
                    <>
                      <img 
                        src={sigBase64} 
                        alt="Signature upload preview" 
                        className="max-h-9 max-w-[80px] object-contain" 
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setSigBase64("")}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[8px] font-bold transition-all cursor-pointer"
                      >
                        Clear
                      </button>
                    </>
                  ) : (
                    <span className="text-[9px] text-slate-400">No Signature img</span>
                  )}
                </div>
                <label className="inline-block px-2.5 py-1 bg-slate-100 hover:bg-slate-200 border rounded-md text-[10px] font-bold text-slate-700 cursor-pointer transition-all">
                  Upload file
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSigChange}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Identity attributes block */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Sarah Connor"
              className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white"
              required
            />
          </div>

          {/* Email Address */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              Institutional Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. sarah.connor@edu.in"
              className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white"
              required
            />
          </div>

          {/* Department Selection */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              Department Group
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {departments.map((dept, idx) => (
                <option key={idx} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Phone Number */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              Mobile Contact
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 9876543210"
              className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          {/* Blood Group */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
              Blood Group
            </label>
            <input
              type="text"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              placeholder="e.g. O+, A+, B-"
              className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          {/* Relation Type */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
              Relation Prefix
            </label>
            <select
              value={relationType}
              onChange={(e) => setRelationType(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="S/O">S/O (Son of)</option>
              <option value="D/O">D/O (Daughter of)</option>
              <option value="W/O">W/O (Wife of)</option>
              <option value="C/O">C/O (Care of)</option>
            </select>
          </div>

          {/* Guardian / Parent Name */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
              Guardian / Parent Name
            </label>
            <input
              type="text"
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              placeholder="e.g. John Connor"
              className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>

          {/* Permanent Address */}
          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">
              Permanent Address
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. #123, 4th Main Road, GJS Block, Mysore - 570008"
              rows={2}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white resize-none"
            />
          </div>

          {/* Role designation */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Role Designation</label>
            <div className="grid grid-cols-3 gap-2">
              {(["student", "faculty", "staff"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2 px-3 border rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    role === r 
                      ? "bg-slate-900 border-slate-900 text-white shadow-sm" 
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Verification Status */}
          <div className="space-y-1">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">ID Layout Review Status</label>
            <div className="grid grid-cols-3 gap-2">
              {(["Pending", "Approved", "Rejected"] as IDStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`py-2 px-3 border rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    status === st 
                      ? st === "Approved" 
                        ? "bg-emerald-600 border-emerald-600 text-white" 
                        : st === "Rejected"
                        ? "bg-rose-600 border-rose-600 text-white"
                        : "bg-amber-600 border-amber-600 text-white"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action triggers */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-50 text-slate-600 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm hover:shadow flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{isEdit ? "Persist Record" : "Register Profile"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
