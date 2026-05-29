import React, { useState, useEffect } from "react";
import { Student, DashboardStats as StatsType, VerificationResult } from "./types";
import { DashboardStats } from "./components/DashboardStats";
import { StudentManager } from "./components/StudentManager";
import { AddEditStudent } from "./components/AddEditStudent";
import { BulkImporter } from "./components/BulkImporter";
import { VerificationPortal } from "./components/VerificationPortal";
import { IDCardPreview } from "./components/IDCardPreview";
import { BulkPrintView } from "./components/BulkPrintView";
import { GSSSLogo, GSSSBuildingBackground } from "./components/StudentCard";

// Lucide Icons imports
import { 
  GraduationCap, 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  FileSpreadsheet, 
  Fingerprint, 
  LogOut, 
  Lock, 
  User, 
  Check, 
  Sparkles,
  Award,
  BookOpen,
  Signature,
  X
} from "lucide-react";

// Custom type-safe scoped fetch function to safely override/shadow window.fetch for all application requests,
// allowing the backend to accurately resolve the browser's external public URL without rewriting the global browser property.
const fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const customInit = init || {};
  const headers = new Headers(customInit.headers || {});
  headers.set("X-Client-Origin", window.location.origin);
  customInit.headers = headers;
  return window.fetch(input, customInit);
};

export default function App() {
  // --- CLIENT-SIDE ROUTING & PORTAL VIEWS ---
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [usnVerifyParam, setUsnVerifyParam] = useState<string | null>(null);

  // --- CORE STATE ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [adminUser, setAdminUser] = useState("");
  const [token, setToken] = useState("");
  const [activeTab, setActiveTab] = useState<"dashboard" | "registry" | "add" | "bulk" | "verify">("dashboard");
  const [students, setStudents] = useState<Student[]>([]);
  const [activeSimulationUsn, setActiveSimulationUsn] = useState<string>("");
  const [stats, setStats] = useState<StatsType>({
    totalIDs: 0,
    pending: 0,
    approved: 0,
    printedToday: 0,
    recentActivity: []
  });
  
  // Custom focus state trackers
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedBulkPrintStudents, setSelectedBulkPrintStudents] = useState<Student[] | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [principalSignature, setPrincipalSignature] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Credentials form state
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");

  // Principal Signature Customize Canvas Drawer state
  const [showSigDrawer, setShowSigDrawer] = useState(false);
  const [newPrincipalSig, setNewPrincipalSig] = useState("");

  // Institution Departments list
  const departments = [
    "Computer Science & Engineering",
    "Information Science & Engineering",
    "Electronics & Communication",
    "Mechanical Engineering",
    "Electrical & Electronics",
    "Civil Engineering",
    "Business Administration (MBA)",
  ];

  // Parse pathing upon mount & route to public validator portal if scanning redirect occurs
  useEffect(() => {
    const handleUrlChange = () => {
      const path = window.location.pathname;
      setCurrentPath(path);
      const verifyMatch = path.match(/^\/verify\/([^\/]+)/);
      if (verifyMatch) {
        setUsnVerifyParam(verifyMatch[1]);
      } else {
        setUsnVerifyParam(null);
      }
    };

    handleUrlChange();
    window.addEventListener("popstate", handleUrlChange);
    return () => window.removeEventListener("popstate", handleUrlChange);
  }, []);

  // Check login state upon mount
  useEffect(() => {
    const savedToken = localStorage.getItem("admin_session");
    const savedUser = localStorage.getItem("admin_user");
    if (savedToken && savedUser) {
      setIsLoggedIn(true);
      setAdminUser(savedUser);
      setToken(savedToken);
    }
  }, []);

  // Synchronize stats & students list whenever logged in
  useEffect(() => {
    if (isLoggedIn) {
      fetchRegistryData();
    }
  }, [isLoggedIn]);

  const fetchRegistryData = async () => {
    setIsLoading(true);
    try {
      const statsRes = await fetch("/api/stats");
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      const studentsRes = await fetch("/api/students");
      if (studentsRes.ok) {
        const studentsData = await studentsRes.json();
        setStudents(studentsData);
      }

      // Pre-fill primary principal signature from dedicated GET endpoint
      const sigRes = await fetch("/api/admin/principal-signature");
      if (sigRes.ok) {
        const sigData = await sigRes.json();
        setPrincipalSignature(sigData.principalSignature);
      }
    } catch (e) {
      console.error("System synchronization failed.", e);
    } finally {
      setIsLoading(false);
    }
  };

  const syncStatsOnly = async () => {
    try {
      const statsRes = await fetch("/api/stats");
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Quick QR code simulation scan verification handler
  const handleQRClickSimulate = (usn: string) => {
    setSelectedStudent(null);
    setSelectedBulkPrintStudents(null);
    setEditingStudent(null);
    setActiveSimulationUsn(usn);
    setActiveTab("verify");
  };

  // Session Login handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginUser || !loginPass) {
      setLoginError("Credentials are required.");
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("admin_session", data.token);
        localStorage.setItem("admin_user", data.username);
        setIsLoggedIn(true);
        setAdminUser(data.username);
        setToken(data.token);
        setLoginUser("");
        setLoginPass("");
      } else {
        setLoginError(data.error || "Access Denied: Invalid credentials.");
      }
    } catch (err) {
      setLoginError("Could not establish server authentication handshake.");
    }
  };

  // Log out handler
  const handleLogOut = () => {
    localStorage.removeItem("admin_session");
    localStorage.removeItem("admin_user");
    setIsLoggedIn(false);
    setAdminUser("");
    setToken("");
    setSelectedStudent(null);
    setEditingStudent(null);
    setActiveTab("dashboard");
  };

  // Save student (Add / Edit) dispatch
  const handleSaveStudent = async (studentData: Partial<Student>) => {
    try {
      if (editingStudent) {
        // Edit Dispatch
        const res = await fetch(`/api/students/${editingStudent.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(studentData)
        });
        if (res.ok) {
          fetchRegistryData();
          setEditingStudent(null);
          setActiveTab("registry");
        }
      } else {
        // Creation Dispatch
        const res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(studentData)
        });
        if (res.ok) {
          fetchRegistryData();
          setActiveTab("registry");
        }
      }
    } catch (e) {
      console.error("Save profile operation aborted.", e);
    }
  };

  // Single Approve / Status dispatcher
  const handleStatusChange = async (id: string, statusText: string) => {
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: statusText })
      });
      if (res.ok) {
        fetchRegistryData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Single Delete dispatcher
  const handleDeleteStudent = async (id: string) => {
    try {
      const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchRegistryData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Bulk deletion dispatcher
  const handleBulkDelete = async (ids: string[]) => {
    try {
      const res = await fetch("/api/students/bulk-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids })
      });
      if (res.ok) {
        fetchRegistryData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Bulk Approval dispatcher
  const handleBulkApprove = async (ids: string[]) => {
    try {
      for (const id of ids) {
        await fetch(`/api/students/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "Approved" })
        });
      }
      fetchRegistryData();
    } catch (e) {
      console.error(e);
    }
  };

  // Bulk CSV parser submit register dispatcher
  const handleBulkCSVImport = async (parsedStudents: any[]): Promise<boolean> => {
    try {
      const res = await fetch("/api/students/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students: parsedStudents })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          await fetchRegistryData();
          return true;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // Mark print output completed
  const handleMarkPrinted = async (studentId: string) => {
    try {
      const res = await fetch(`/api/cards/${studentId}/print`, { method: "POST" });
      if (res.ok) {
        // Instant sync stats of print total count
        syncStatsOnly();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBulkMarkPrinted = async (studentIds: string[]) => {
    try {
      await Promise.all(studentIds.map(async (sid) => {
        await fetch(`/api/cards/${sid}/print`, { method: "POST" });
      }));
      syncStatsOnly();
    } catch (e) {
      console.error("Bulk print registration failed", e);
    }
  };

  // Public/Gate QR Search Lookup Dispatch callback
  const handleSearchVerifyRequest = async (searchUsn: string): Promise<VerificationResult> => {
    try {
      const res = await fetch(`/api/verify/${searchUsn}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.error(e);
    }
    return {
      isValid: false,
      student: null,
      message: "External verifiers lookup offline."
    };
  };

  // Admin Change Principal Signature signature asset text/svg
  const handleUpdatePrincipalSig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrincipalSig.trim()) return;

    // Convert string to base64 SVG representing cursive signature text
    const cursiveSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="60" viewBox="0 0 150 60"><text x="10" y="38" font-family="Brush Script MT, cursive, Georgia, serif" font-size="28" fill="%230284c7" font-style="italic">${newPrincipalSig.trim()}</text></svg>`;

    try {
      const res = await fetch("/api/admin/principal-signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signature: cursiveSvg })
      });

      if (res.ok) {
        setPrincipalSignature(cursiveSvg);
        setNewPrincipalSig("");
        setShowSigDrawer(false);
        fetchRegistryData();
      }
    } catch (e) {
      console.error(e);
    }
  };


  // ==========================================
  // VIEW RENDERER A: PUBLIC VERIFY ROUTE VIEW
  // ==========================================
  if (usnVerifyParam) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <VerificationPortal 
          usnParam={usnVerifyParam} 
          onSearchVerify={handleSearchVerifyRequest} 
        />
        <div className="mt-8 text-center space-y-2">
          <p className="text-[10px] text-slate-550 uppercase tracking-widest font-mono">
            GSSSIETW Academic Registrar Gateways • Secure SSL Enforced
          </p>
          <button 
            onClick={() => window.location.href = "/"}
            className="text-xs text-blue-400 hover:underline cursor-pointer font-bold uppercase tracking-wider block"
          >
            Access Administrator Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW RENDERER B: SECURE ADMIN LOGIN VIEW
  // ==========================================
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
        
        {/* Real photographic/watermarked college monument backdrop */}
        <GSSSBuildingBackground className="absolute inset-0 w-full h-full opacity-15 object-cover pointer-events-none select-none z-0 filter desaturate-50" />

        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden relative z-10 transition-all">
          {/* Header */}
          <div className="p-6 text-center border-b border-slate-100 bg-slate-50/50 flex flex-col items-center">
            <div className="p-2 mb-3.5 hover:scale-105 transition-transform">
              <GSSSLogo className="w-14 h-14 pointer-events-none" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight leading-snug">
              GSSSIETW
            </h1>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold font-mono">
              Smart ID Ledger Control Panel
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            {loginError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-700">
                {loginError}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black tracking-wider text-slate-500 block">
                Dashboard Username
              </label>
              <div className="relative">
                <User className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. admin"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-black tracking-wider text-slate-500 block">
                Secure Account Password
              </label>
              <div className="relative">
                <Lock className="w-4.5 h-4.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="Insert secure passcode..."
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              <span>Unlock Admin Ledger</span>
            </button>
          </form>

          {/* Tips footer block */}
          <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-150 text-center">
            <p className="text-[10px] text-slate-400 leading-normal font-medium">
              Demo access configured: <strong>admin</strong> and passcode <strong>admin123</strong>
            </p>
          </div>
        </div>

        {/* Outer label */}
        <p className="text-[9px] text-slate-400 font-mono tracking-widest uppercase mt-6">
          Institutional Access Portal • Authorized Registrar Personnel Only
        </p>
      </div>
    );
  }

  // ==========================================
  // VIEW RENDERER C: GENERAL SYSTEM WORKPLACE
  // ==========================================
  const renderWorkspaceTab = () => {
    // If active preview selection is set, give it exclusive routing!
    if (selectedStudent) {
      return (
        <IDCardPreview 
          student={selectedStudent} 
          principalSignature={principalSignature}
          onBack={() => {
            setSelectedStudent(null);
            setActiveTab("registry");
          }}
          onMarkPrinted={handleMarkPrinted}
          onQRClick={handleQRClickSimulate}
        />
      );
    }

    // If active bulk print selection is set, give it exclusive routing!
    if (selectedBulkPrintStudents) {
      return (
        <BulkPrintView
          students={selectedBulkPrintStudents}
          principalSignature={principalSignature}
          onBack={() => {
            setSelectedBulkPrintStudents(null);
            setActiveTab("registry");
          }}
          onMarkPrinted={handleBulkMarkPrinted}
          onQRClick={handleQRClickSimulate}
        />
      );
    }

    // Otherwise, render matching workspace tab panels
    switch (activeTab) {
      case "registry":
        return (
          <StudentManager
            students={students}
            departments={departments}
            onSelectStudent={(std) => {
              // Quick automatic card compile request trigger
              fetch(`/api/students/${std.id}/generate`, { method: "POST" })
                .then(res => res.json())
                .then(data => {
                  if (data.success) {
                    setSelectedStudent(data.student);
                  }
                });
            }}
            onEditStudent={(std) => {
              setEditingStudent(std);
              setActiveTab("add");
            }}
            onDeleteStudent={handleDeleteStudent}
            onBulkDelete={handleBulkDelete}
            onStatusChange={handleStatusChange}
            onBulkApprove={handleBulkApprove}
            onBulkPrint={(ids) => {
              const selectedReg = students.filter(s => ids.includes(s.id));
              setSelectedBulkPrintStudents(selectedReg);
            }}
          />
        );
      case "add":
        return (
          <AddEditStudent
            student={editingStudent}
            onSave={handleSaveStudent}
            departments={departments}
            onCancel={() => {
              setEditingStudent(null);
              setActiveTab("registry");
            }}
          />
        );
      case "bulk":
        return (
          <BulkImporter
            onImport={handleBulkCSVImport}
            departments={departments}
            onCancel={() => setActiveTab("registry")}
          />
        );
      case "verify":
        return (
          <VerificationPortal 
            onSearchVerify={handleSearchVerifyRequest} 
            gatewaySearchUsn={activeSimulationUsn}
          />
        );
      case "dashboard":
      default:
        return (
          <DashboardStats
            stats={stats}
            isLoading={isLoading}
            onRefresh={fetchRegistryData}
          />
        );
    }
  };


  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800">
      
      {/* Top Navbar Header */}
      <header className="no-print h-14 bg-slate-900 text-white flex items-center justify-between px-6 border-b border-slate-800 shadow relative z-20">
        <div className="flex items-center gap-3">
          <div className="p-1 bg-transparent rounded-lg">
            <GSSSLogo className="w-8 h-8 text-white pointer-events-none" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight">Smart Permanent ID Cards Ledger</h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-0.5">University Registrar Console</p>
          </div>
        </div>

        {/* Secondary controls login profile info */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              Ledger Secure
            </span>
            <span className="text-xs font-bold text-slate-300">Admin: {adminUser}</span>
          </div>

          <button
            onClick={handleLogOut}
            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-bold uppercase tracking-wider border border-red-950/40 hover:bg-red-950/10 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden xs:inline">Log out</span>
          </button>
        </div>
      </header>


      {/* Main workplace layout with responsive side column */}
      <div className="flex-grow flex flex-col md:flex-row min-h-0">
        
        {/* Sidebar Navigation Column */}
        <nav className="no-print w-full md:w-56 bg-slate-950 border-r border-slate-900 text-slate-400 shadow-xl flex flex-col justify-between flex-shrink-0 relative z-10 py-5">
          <div className="space-y-6">
            <div className="px-4">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 font-mono">Workspace Navigation</span>
            </div>

            {/* Menu Group Links */}
            <div className="space-y-1 px-2">
              {[
                { id: "dashboard", label: "Overview Dashboard", icon: LayoutDashboard },
                { id: "registry", label: "Credential Registry", icon: Users },
                { id: "add", label: "Register Profile", icon: UserPlus },
                { id: "bulk", label: "CSV Bulk Importer", icon: FileSpreadsheet },
                { id: "verify", label: "Gate Verification", icon: Fingerprint },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id && !selectedStudent && !selectedBulkPrintStudents;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedStudent(null);
                      setEditingStudent(null);
                      setSelectedBulkPrintStudents(null);
                      setActiveSimulationUsn(""); // reset active simulation lookup upon manual sidebar click
                      setActiveTab(item.id as any);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all relative cursor-pointer ${
                      isActive 
                        ? "bg-slate-900 text-white" 
                        : "hover:bg-slate-900/40 hover:text-slate-200"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r-md"></span>
                    )}
                    <Icon className={`w-4 h-4 ${isActive ? "text-blue-500" : "text-slate-400"}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick config options footer links inside sidebar */}
          <div className="px-4 pt-4 border-t border-slate-900 mt-6 space-y-3.5">
            <div>
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-500 font-mono">Ledger Settings</span>
            </div>

            <button
              onClick={() => setShowSigDrawer(true)}
              className="w-full flex items-center gap-2 py-1.5 text-left text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <Signature className="w-4 h-4 text-blue-400" />
              <span>Signatures Office</span>
            </button>
          </div>
        </nav>


        {/* Visual Content Workplace Display Area */}
        <main className="flex-grow p-4 md:p-6 overflow-y-auto print:p-0 print:m-0">
          <div className="max-w-6xl mx-auto">
            {renderWorkspaceTab()}
          </div>
        </main>
      </div>

      {/* Signature customized draw modal dialogue drawer */}
      {showSigDrawer && (
        <div className="no-print fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-md space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Signature className="w-5 h-5 text-blue-600" />
                <h4 className="font-bold text-slate-800">Authorized Academic Seal</h4>
              </div>
              <button 
                onClick={() => setShowSigDrawer(false)}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePrincipalSig} className="space-y-4">
              <p className="text-xs text-slate-500 leading-normal">
                Input the authorized principal name below. The system automatically digitizes a high-contrast vector calligraphy cursive signature template.
              </p>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                  Principal Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Aris Vance"
                  value={newPrincipalSig}
                  onChange={(e) => setNewPrincipalSig(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-bold text-slate-800"
                  required
                />
              </div>

              {/* Preview simulated cursive signature */}
              {newPrincipalSig.trim() && (
                <div className="space-y-1 pt-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Cursive Calligraphy Preview</span>
                  <div className="p-4 bg-slate-50 rounded-lg border border-dashed flex items-center justify-center min-h-16">
                    <span className="font-serif select-none italic text-2xl text-sky-800 font-bold text-center">
                      {newPrincipalSig.trim()}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowSigDrawer(false)}
                  className="px-4 py-2 border rounded-lg text-xs font-semibold hover:bg-slate-50 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow cursor-pointer"
                >
                  Save Calligraphy Signature
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
