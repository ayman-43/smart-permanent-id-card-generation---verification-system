import React, { useState } from "react";
import { Student } from "../types";
import { RefreshCw } from "lucide-react";

// @ts-ignore
import gsssBuilding from "../assets/images/media__1780066013839.jpg";
// @ts-ignore
import templateFront from "../assets/images/student_template_front.jpg";

// Backward-compatible QRCode component
export const QRCode: React.FC<{ value: string; size?: number; qrPath?: string }> = ({ value, size = 55, qrPath }) => {
  if (qrPath) {
    return (
      <img
        src={qrPath}
        alt="QR Code"
        style={{ width: `${size}px`, height: `${size}px` }}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <div 
      style={{ width: `${size}px`, height: `${size}px` }} 
      className="bg-white border border-slate-300 flex items-center justify-center text-[5px] text-slate-400"
    >
      QR: {value}
    </div>
  );
};

interface StudentCardProps {
  student: Student;
  principalSignature: string;
  themeColor?: "blue" | "emerald" | "violet" | "rose" | "amber" | "slate";
  forcedSide?: "front" | "back";
  templateStyle?: "legacy" | "academic" | "minimalist" | "tech-dark" | "gradient";
  onQRClick?: (usn: string) => void;
}

// Injected Google Fonts block for exact heavy display sans-serif (Poppins, Montserrat, Space Grotesk, Outfit, and JetBrains Mono)
const FontStyle: React.FC = () => (
  <style dangerouslySetInnerHTML={{ __html: `
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&family=Poppins:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700;800&display=swap');
    .font-montserrat {
      font-family: 'Montserrat', sans-serif;
    }
    .font-poppins {
      font-family: 'Poppins', sans-serif;
    }
    .font-space {
      font-family: 'Space Grotesk', sans-serif;
    }
    .font-outfit {
      font-family: 'Outfit', sans-serif;
    }
    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }
  `}} />
);

// High-fidelity self-contained official GSSS college crest logo vector
export const GSSSAcademicEmblem: React.FC<{ className?: string }> = ({ className = "w-[10.5mm] h-[10.5mm]" }) => {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Red sunburst rays at top */}
      <g stroke="#FF2D55" strokeWidth="1.8" strokeLinecap="round">
        <path d="M50 8 L50 18" />
        <path d="M42 11 L46 19" />
        <path d="M58 11 L54 19" />
        <path d="M34 16 L41 22" />
        <path d="M66 16 L59 22" />
        <path d="M28 24 L36 27" />
        <path d="M72 24 L64 27" />
      </g>
      <circle cx="50" cy="20" r="6" fill="#FF2D55" />

      {/* Book outline (purple) */}
      <path 
        d="M 22 62 C 34 62, 46 65, 50 72 C 54 65, 66 62, 78 62 L 78 35 C 66 35, 54 38, 50 45 C 46 38, 34 35, 22 35 Z" 
        fill="white" 
        stroke="#8B008B" 
        strokeWidth="2.5" 
        strokeLinejoin="round" 
      />

      {/* Pages detail blocks */}
      <path d="M 26 38 C 34 38, 44 41, 48 46 L 48 70 C 44 65, 34 62, 26 62" stroke="#8B008B" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M 74 38 C 66 38, 56 41, 52 46 L 52 70 C 56 65, 66 62, 74 62" stroke="#8B008B" strokeWidth="0.8" strokeLinejoin="round" />

      {/* Oval red border around central Diya */}
      <ellipse cx="50" cy="52" rx="9" ry="12" stroke="#FF2D55" strokeWidth="1" fill="none" />

      {/* Central Diya with glowing flame */}
      <path d="M 50 44 C 47 48, 45 49, 45 52 C 45 55, 47 57, 50 57 C 53 57, 55 55, 55 52 C 55 49, 53 48, 50 44 Z" fill="#FF2D55" />
      {/* Yellow inner flame */}
      <path d="M 50 46 C 48 49, 47 50, 47 52 C 47 54, 48 55, 50 55 C 52 55, 53 54, 53 52 C 53 50, 52 49, 50 46 Z" fill="#FFC107" />
    </svg>
  );
};

// Backward-compatible logo export pointing to the vectors
export const GSSSLogo: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => {
  return <GSSSAcademicEmblem className={className} />;
};

// Photographic, high-fidelity college dome monument background watermarked layer
export const GSSSBuildingBackground: React.FC<{ className?: string }> = ({ className = "absolute inset-0 w-full h-full opacity-[0.38] pointer-events-none select-none z-0" }) => {
  return (
    <img 
      src={gsssBuilding} 
      alt="GSSSIETW College Monument" 
      className={`${className} object-cover`}
      referrerPolicy="no-referrer"
    />
  );
};

// Fallback cursive signature line
const FallbackCursiveSignature: React.FC = () => (
  <svg viewBox="0 0 100 35" className="w-[18mm] h-[6.5mm] opacity-95 select-none pointer-events-none" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M 5 20 C 13 14, 20 8, 26 22 Q 30 11, 35 17 Q 39 12, 45 7 Q 49 19, 54 13 Q 58 8, 64 21 Q 72 11, 80 5 Q 85 14, 90 20 Q 95 13, 98 15 M 65 15 L 94 15" 
      fill="none" 
      stroke="#111827" 
      strokeWidth="2.2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
  </svg>
);

// Color Themes Map
const colorThemes = {
  blue: {
    primary: "#2563eb",
    dark: "#1e3a8a",
    light: "#eff6ff",
    text: "#1e40af",
    border: "#93c5fd",
    glow: "rgba(37, 99, 235, 0.45)",
    gradient: "from-blue-600 via-indigo-600 to-indigo-850",
    bgClass: "bg-blue-600",
    textClass: "text-blue-600"
  },
  emerald: {
    primary: "#059669",
    dark: "#064e3b",
    light: "#ecfdf5",
    text: "#065f46",
    border: "#6ee7b7",
    glow: "rgba(5, 150, 105, 0.45)",
    gradient: "from-emerald-600 via-teal-600 to-cyan-850",
    bgClass: "bg-emerald-600",
    textClass: "text-emerald-600"
  },
  violet: {
    primary: "#7c3aed",
    dark: "#4c1d95",
    light: "#f5f3ff",
    text: "#5b21b6",
    border: "#c4b5fd",
    glow: "rgba(124, 58, 237, 0.45)",
    gradient: "from-violet-600 via-purple-600 to-fuchsia-850",
    bgClass: "bg-violet-600",
    textClass: "text-violet-600"
  },
  rose: {
    primary: "#e11d48",
    dark: "#881337",
    light: "#fff1f2",
    text: "#9f1239",
    border: "#fca5a5",
    glow: "rgba(225, 29, 72, 0.45)",
    gradient: "from-rose-600 via-pink-600 to-red-850",
    bgClass: "bg-rose-600",
    textClass: "text-rose-600"
  },
  amber: {
    primary: "#d97706",
    dark: "#78350f",
    light: "#fef3c7",
    text: "#92400e",
    border: "#fde047",
    glow: "rgba(217, 119, 6, 0.45)",
    gradient: "from-amber-500 via-orange-500 to-red-750",
    bgClass: "bg-amber-600",
    textClass: "text-amber-600"
  },
  slate: {
    primary: "#475569",
    dark: "#0f172a",
    light: "#f8fafc",
    text: "#1e293b",
    border: "#cbd5e1",
    glow: "rgba(71, 85, 105, 0.45)",
    gradient: "from-slate-600 via-slate-700 to-slate-900",
    bgClass: "bg-slate-700",
    textClass: "text-slate-700"
  }
};

// Helper to get branch abbreviations for dynamic label output
const getShortBranch = (dept: string): string => {
  if (!dept) return "";
  const d = dept.toLowerCase();
  if (d.includes("computer science") || d.includes("cse")) return "CSE";
  if (d.includes("information science") || d.includes("ise")) return "ISE";
  if (d.includes("electronics") || d.includes("ece")) return "ECE";
  if (d.includes("mechanical") || d.includes("me")) return "ME";
  if (d.includes("electrical") || d.includes("eee")) return "EEE";
  if (d.includes("civil") || d.includes("cv")) return "CIVIL";
  if (d.includes("business") || d.includes("mba")) return "MBA";
  if (d.includes("artificial intelligence") || d.includes("aiml")) return "AI & ML";
  return dept.toUpperCase();
};

const isDefaultSignature = (sig: string) => {
  return !sig || sig.trim() === "" || sig.includes("Principal Office") || sig.includes("0284c7") || sig.includes("stroke-width=\"2.5\"") || sig.includes("stroke-width=\\\"2.5\\\"");
};

const getSafeSignatureSrc = (src: string): string => {
  if (!src) return "";
  if (src.startsWith("data:image/svg+xml") && (src.includes("<svg") || src.includes("<SVG"))) {
    const commaIndex = src.indexOf(",");
    if (commaIndex !== -1) {
      const rawSvg = src.substring(commaIndex + 1);
      const cleanedSvg = rawSvg.replace(/\\"/g, '"');
      return `data:image/svg+xml,${encodeURIComponent(cleanedSvg)}`;
    }
  }
  return src;
};

export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  principalSignature,
  themeColor = "blue",
  forcedSide,
  templateStyle = "legacy",
  onQRClick
}) => {
  const [isFlippedLocal, setIsFlippedLocal] = useState(false);
  const isFlipped = forcedSide ? (forcedSide === "back") : isFlippedLocal;
  const isSigDefault = isDefaultSignature(principalSignature);

  // 1. FRONT SIDE COMPONENT VIEW
  const CardFront = () => {
    const theme = colorThemes[themeColor] || colorThemes.blue;

    if (templateStyle === "academic") {
      return (
        <div 
          className="relative w-[55mm] h-[86mm] overflow-hidden select-none bg-white font-poppins"
          style={{ width: "55mm", height: "86mm" }}
        >
          <FontStyle />
          {/* Watermark Background */}
          <div className="absolute inset-0 z-0 opacity-[0.12] select-none filter desaturate pointer-events-none">
            <img src={gsssBuilding} className="w-full h-full object-cover" alt="monument" />
          </div>

          {/* Top Banner Header */}
          <div className={`absolute top-0 left-0 right-0 h-[17.5mm] flex items-center z-10 p-2 ${theme.bgClass}`}>
            <div className="w-[8.5mm] h-[8.5mm] rounded-full bg-white flex items-center justify-center shadow-sm flex-shrink-0">
              <GSSSAcademicEmblem className="w-[7.0mm] h-[7.0mm]" />
            </div>
            <div className="ml-2 text-left flex-grow">
              <h2 className="text-white font-montserrat font-black text-[6.2px] tracking-wide uppercase leading-tight">GSSS IETW</h2>
              <p className="text-slate-100 font-poppins text-[4.2px] font-semibold tracking-tight uppercase leading-none mt-0.5">
                Institute of Engineering & Technology for Women
              </p>
              <span className="text-yellow-450 font-poppins text-[4.0px] font-black tracking-widest uppercase block mt-0.5">MYSURU</span>
            </div>
          </div>

          {/* Dynamic Photo Container */}
          <div className="absolute top-[22.5mm] left-[17.5mm] w-[20.0mm] h-[25.0mm] z-10 flex items-center justify-center">
            <img
              src={student.photoPath}
              alt="student"
              className="w-full h-full object-cover rounded shadow-sm border-2"
              style={{ borderColor: theme.primary }}
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Student Details */}
          <div className="absolute top-[49.5mm] left-0 right-0 text-center px-3 z-10 flex flex-col items-center">
            {/* Student Name */}
            <h1 
              className="font-montserrat font-black text-slate-800 uppercase tracking-tight leading-tight w-full truncate"
              style={{ fontSize: student.fullName.length > 20 ? "7.2px" : "8.8px" }}
            >
              {student.fullName}
            </h1>

            {/* USN code */}
            <div className="font-mono font-bold text-slate-500 text-[7.5px] mt-[1.5px] tracking-widest">
              {student.usn}
            </div>

            {/* Department */}
            <p 
              className="font-poppins font-bold text-slate-650 uppercase tracking-wide leading-tight mt-[2px] max-w-[48mm] break-words"
              style={{ fontSize: student.department.length > 25 ? "5.4px" : "6.5px" }}
            >
              {student.department}
            </p>
          </div>

          {/* Signatures overlay area */}
          {/* Card Holder signature block */}
          <div className="absolute left-[3.5mm] bottom-[14.0mm] w-[22.0mm] h-[10.0mm] z-10 flex flex-col items-center justify-end select-none">
            {student.studentSignaturePath ? (
              <img
                src={getSafeSignatureSrc(student.studentSignaturePath)}
                alt="Student Signature"
                className="max-h-[8.0mm] max-w-[21.0mm] object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-[8.0mm] w-[18.0mm]" />
            )}
          </div>
          <div className="absolute left-[3.5mm] bottom-[4.5mm] w-[22.0mm] text-center">
            <div className="border-t border-slate-350 w-full my-[1px]"></div>
            <span className="text-[4.8px] font-bold text-slate-400 font-poppins uppercase tracking-wider block">Card Holder</span>
          </div>

          {/* Principal signature block */}
          <div className="absolute right-[3.5mm] bottom-[14.0mm] w-[22.0mm] h-[10.0mm] z-10 flex flex-col items-center justify-end select-none">
            {!isSigDefault ? (
              <img
                src={getSafeSignatureSrc(principalSignature)}
                alt="Principal Signature"
                className="max-h-[8.0mm] max-w-[21.0mm] object-contain filter brightness-[0.8] contrast-[1.2]"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-[8.0mm] w-[18.0mm]" />
            )}
          </div>
          <div className="absolute right-[3.5mm] bottom-[4.5mm] w-[22.0mm] text-center">
            <div className="border-t border-slate-350 w-full my-[1px]"></div>
            <span className="text-[4.8px] font-bold text-slate-400 font-poppins uppercase tracking-wider block">Principal</span>
          </div>

          {/* Colored dynamic footer bar */}
          <div className={`absolute left-0 right-0 bottom-0 h-[10.5mm] flex items-center justify-center text-center z-20 ${theme.bgClass}`}>
            <span className="text-white font-montserrat font-black text-[9.0px] uppercase tracking-widest leading-none">
              {student.role === "faculty" ? "FACULTY -" : (student.role === "staff" ? "STAFF -" : "STUDENT -")} {getShortBranch(student.department) || "GSSSIETW"}
            </span>
          </div>
        </div>
      );
    }

    if (templateStyle === "minimalist") {
      return (
        <div 
          className="relative w-[55mm] h-[86mm] overflow-hidden select-none bg-slate-50 font-poppins border-[1.5mm] border-slate-100 flex flex-col justify-between"
          style={{ width: "55mm", height: "86mm" }}
        >
          <FontStyle />
          {/* Watermark Background */}
          <div className="absolute inset-0 z-0 opacity-[0.05] select-none filter desaturate pointer-events-none">
            <img src={gsssBuilding} className="w-full h-full object-cover" alt="monument" />
          </div>
          {/* Inner Accent Line */}
          <div className="absolute inset-[0.5mm] border border-dashed z-0 pointer-events-none rounded-sm" style={{ borderColor: theme.primary }}></div>

          {/* Header */}
          <div className="absolute top-[3.0mm] left-0 right-0 text-center z-10 px-2 flex flex-col items-center gap-0.5">
            <span className="font-poppins font-black tracking-widest text-[5.2px] text-slate-400 uppercase">GSSS ACADEMIC GATEWAY</span>
            <h2 className="font-montserrat font-extrabold text-[7.5px] text-slate-800 uppercase tracking-tight leading-none">
              Institute of Engineering & Tech for Women
            </h2>
          </div>

          {/* Profile Section Side-by-Side */}
          {/* Photograph Left */}
          <div className="absolute top-[15.5mm] left-[4.5mm] w-[18.0mm] h-[22.5mm] z-10">
            <img
              src={student.photoPath}
              alt="student"
              className="w-full h-full object-cover border rounded-md shadow-sm bg-white"
              style={{ borderColor: theme.border }}
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Details Right */}
          <div className="absolute top-[16.5mm] left-[24.5mm] right-[4.5mm] text-left z-10 space-y-1.5">
            <div>
              <span className="text-[5.0px] font-black uppercase text-slate-400 tracking-wider block">FullName</span>
              <h1 className="font-montserrat font-black text-slate-800 uppercase tracking-tight text-[8.5px] leading-tight line-clamp-2">
                {student.fullName}
              </h1>
            </div>

            <div>
              <span className="text-[5.0px] font-black uppercase text-slate-400 tracking-wider block">ID Serial (USN)</span>
              <span className="font-mono text-[7.8px] font-bold text-slate-700 block tracking-wider bg-white border border-slate-200 px-1 py-[1.2px] w-fit rounded-sm">
                {student.usn}
              </span>
            </div>
          </div>

          {/* Middle Accent line divider */}
          <div className="absolute top-[40.5mm] left-[4.5mm] right-[4.5mm] h-[0.3mm] z-10" style={{ backgroundColor: theme.primary }}></div>

          {/* Role and Department beneath photo */}
          <div className="absolute top-[43.0mm] left-[4.5mm] right-[4.5mm] text-left z-10 flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[5.5px] uppercase font-black tracking-wider text-slate-400 font-poppins block">Division</span>
              <span className="px-1.5 py-0.5 rounded text-[5.8px] font-black uppercase tracking-wider text-white" style={{ backgroundColor: theme.primary }}>
                {student.role}
              </span>
            </div>
            <div>
              <span className="text-[5.5px] uppercase font-black tracking-wider text-slate-400 font-poppins block">Department</span>
              <p className="font-poppins font-extrabold text-slate-700 text-[6.8px] uppercase tracking-wide leading-tight">
                {student.department}
              </p>
            </div>
          </div>

          {/* Signatures */}
          <div className="absolute left-[4.5mm] bottom-[9.0mm] w-[20.0mm] h-[9.0mm] z-10 flex flex-col items-center justify-end">
            {student.studentSignaturePath ? (
              <img
                src={getSafeSignatureSrc(student.studentSignaturePath)}
                alt="Student Signature"
                className="max-h-[7.0mm] max-w-[19.0mm] object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-[7.0mm] w-[18.0mm]" />
            )}
          </div>
          <div className="absolute left-[4.5mm] bottom-[3.5mm] w-[20.0mm] text-center">
            <div className="border-t border-slate-200 w-full my-[1px]"></div>
            <span className="text-[4.2px] font-bold text-slate-400 font-poppins uppercase tracking-wider block">Registrant</span>
          </div>

          <div className="absolute right-[4.5mm] bottom-[9.0mm] w-[20.0mm] h-[9.0mm] z-10 flex flex-col items-center justify-end">
            {!isSigDefault ? (
              <img
                src={getSafeSignatureSrc(principalSignature)}
                alt="Principal Signature"
                className="max-h-[7.0mm] max-w-[19.0mm] object-contain filter grayscale"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-[7.0mm] w-[18.0mm]" />
            )}
          </div>
          <div className="absolute right-[4.5mm] bottom-[3.5mm] w-[20.0mm] text-center">
            <div className="border-t border-slate-200 w-full my-[1px]"></div>
            <span className="text-[4.2px] font-bold text-slate-400 font-poppins uppercase tracking-wider block">Registrar</span>
          </div>
        </div>
      );
    }

    if (templateStyle === "tech-dark") {
      return (
        <div 
          className="relative w-[55mm] h-[86mm] overflow-hidden select-none bg-[#0B0F19] text-white font-space border border-slate-800/85"
          style={{ width: "55mm", height: "86mm" }}
        >
          <FontStyle />
          {/* Watermark Background */}
          <div className="absolute inset-0 z-0 opacity-[0.06] select-none filter desaturate invert pointer-events-none">
            <img src={gsssBuilding} className="w-full h-full object-cover" alt="monument" />
          </div>
          
          {/* Futuristic Radial Glow background */}
          <div className="absolute top-[10mm] left-[5mm] w-[45mm] h-[45mm] z-0 rounded-full blur-[25px] opacity-[0.25] pointer-events-none"
               style={{ background: `radial-gradient(circle, ${theme.primary} 0%, transparent 70%)` }}></div>

          {/* Top Header */}
          <div className="absolute top-[3.0mm] left-[4.0mm] right-[4.0mm] flex items-center gap-1.5 z-10 border-b border-slate-800/60 pb-1.5">
            <div className="p-[0.5px] bg-slate-800 rounded-sm flex items-center justify-center">
              <GSSSAcademicEmblem className="w-[5.5mm] h-[5.5mm] filter brightness-[1.6] contrast-[1.2]" />
            </div>
            <div className="text-left leading-none">
              <h2 className="text-white font-space font-bold text-[7.0px] tracking-widest uppercase">GSSSIETW</h2>
              <span className="text-slate-500 font-mono text-[4.0px] font-bold tracking-tight uppercase">SECURE CAMPUS SYSTEM</span>
            </div>
            <div className="ml-auto flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
              <span className="text-slate-400 font-mono text-[4.0px] uppercase font-bold">ONLINE</span>
            </div>
          </div>

          {/* Student Photo */}
          <div className="absolute top-[17.5mm] left-[17.5mm] w-[20.0mm] h-[24.5mm] z-10">
            <img
              src={student.photoPath}
              alt="student"
              className="w-full h-full object-cover rounded-md border"
              style={{ 
                borderColor: theme.primary,
                boxShadow: `0 0 12px ${theme.glow}`
              }}
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Role badge */}
          <div className="absolute top-[43.5mm] left-[17.5mm] w-[20.0mm] z-10 text-center">
            <span className="px-2 py-[1px] bg-slate-900/90 border border-slate-700 text-slate-300 font-mono text-[5.2px] font-bold rounded-full uppercase tracking-widest block mx-auto shadow-inner">
              {student.role}
            </span>
          </div>

          {/* Details */}
          <div className="absolute top-[48.0mm] left-2 right-2 text-center z-10 flex flex-col items-center">
            <h1 
              className="font-space font-bold text-white uppercase tracking-tight leading-tight w-full truncate"
              style={{ fontSize: student.fullName.length > 20 ? "7.2px" : "8.5px" }}
            >
              {student.fullName}
            </h1>
            
            <span className="font-mono font-bold text-[8.0px] mt-[1px] tracking-wider" style={{ color: theme.border }}>
              {student.usn}
            </span>

            <p className="font-mono text-slate-450 font-bold uppercase text-[5.8px] tracking-tight leading-normal mt-[1.5px] max-w-[46mm] break-words">
              {student.department}
            </p>
          </div>

          {/* Signatures with inverting color filters */}
          <div className="absolute left-[4.0mm] bottom-[11.0mm] w-[20.0mm] h-[8.5mm] z-10 flex flex-col items-center justify-end select-none">
            {student.studentSignaturePath ? (
              <img
                src={getSafeSignatureSrc(student.studentSignaturePath)}
                alt="Student Signature"
                className="max-h-[6.5mm] max-w-[19.0mm] object-contain filter invert brightness-[2.0]"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-[6.5mm] w-[18.0mm]" />
            )}
          </div>
          <div className="absolute left-[4.0mm] bottom-[3.5mm] w-[20.0mm] text-center">
            <div className="border-t border-slate-800 w-full my-[1px]"></div>
            <span className="text-[3.8px] font-bold text-slate-550 font-mono uppercase tracking-widest block">Signature</span>
          </div>

          <div className="absolute right-[4.0mm] bottom-[11.0mm] w-[20.0mm] h-[8.5mm] z-10 flex flex-col items-center justify-end select-none">
            {!isSigDefault ? (
              <img
                src={getSafeSignatureSrc(principalSignature)}
                alt="Principal Signature"
                className="max-h-[6.5mm] max-w-[19.0mm] object-contain filter invert brightness-[2.0]"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-[6.5mm] w-[18.0mm]" />
            )}
          </div>
          <div className="absolute right-[4.0mm] bottom-[3.5mm] w-[20.0mm] text-center">
            <div className="border-t border-slate-800 w-full my-[1px]"></div>
            <span className="text-[3.8px] font-bold text-slate-550 font-mono uppercase tracking-widest block">Principal</span>
          </div>
        </div>
      );
    }

    if (templateStyle === "gradient") {
      return (
        <div 
          className={`relative w-[55mm] h-[86mm] overflow-hidden select-none font-outfit bg-gradient-to-br ${theme.gradient}`}
          style={{ width: "55mm", height: "86mm" }}
        >
          <FontStyle />
          {/* Watermark Background */}
          <div className="absolute inset-0 z-0 opacity-[0.1] select-none filter desaturate mix-blend-overlay pointer-events-none">
            <img src={gsssBuilding} className="w-full h-full object-cover" alt="monument" />
          </div>

          {/* Frosted Glass Layout Container */}
          <div className="absolute inset-[1.8mm] bg-white/70 backdrop-blur-md border border-white/35 shadow-sm p-[2.2mm] flex flex-col justify-between">
            {/* Header */}
            <div className="flex items-center justify-between pb-1 border-b border-slate-800/10">
              <GSSSAcademicEmblem className="w-[5.5mm] h-[5.5mm]" />
              <div className="text-right leading-none flex-grow pl-1">
                <h2 className="font-outfit font-black text-[7.0px] text-slate-800 tracking-wide uppercase">GSSS IETW</h2>
                <span className="font-outfit font-bold text-slate-500 text-[3.8px] tracking-tight uppercase leading-none">MYSURU</span>
              </div>
            </div>

            {/* Circular Photograph center aligned */}
            <div className="flex justify-center items-center py-[1mm]">
              <div className="w-[18.0mm] h-[18.0mm] rounded-full border-2 border-white overflow-hidden shadow-md bg-white">
                <img
                  src={student.photoPath}
                  alt="student"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Details */}
            <div className="text-center space-y-0.5">
              <span className="px-1.5 py-[0.5px] bg-slate-800 text-white font-outfit font-black text-[4.8px] rounded uppercase tracking-wider inline-block">
                {student.role}
              </span>
              <h1 
                className="font-outfit font-black text-slate-850 uppercase tracking-tight leading-tight w-full truncate"
                style={{ fontSize: student.fullName.length > 20 ? "7.2px" : "8.2px" }}
              >
                {student.fullName}
              </h1>
              <span className="font-mono text-[7.2px] text-slate-650 tracking-widest uppercase font-bold block">
                {student.usn}
              </span>
              <p className="font-outfit font-bold text-slate-555 uppercase text-[5.8px] tracking-wide leading-tight max-w-[42mm] mx-auto break-words">
                {student.department}
              </p>
            </div>

            {/* Signatures */}
            <div className="flex items-end justify-between pt-[1mm]">
              <div className="w-[18.0mm] text-center">
                <div className="h-[7.0mm] flex items-end justify-center select-none">
                  {student.studentSignaturePath && (
                    <img
                      src={getSafeSignatureSrc(student.studentSignaturePath)}
                      alt="Student Signature"
                      className="max-h-[6.5mm] max-w-[17.0mm] object-contain"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
                <div className="border-t border-slate-800/15 w-full my-[1px]"></div>
                <span className="text-[3.8px] font-bold text-slate-400 uppercase tracking-wider block">Student</span>
              </div>

              <div className="w-[18.0mm] text-center">
                <div className="h-[7.0mm] flex items-end justify-center select-none">
                  {!isSigDefault && (
                    <img
                      src={getSafeSignatureSrc(principalSignature)}
                      alt="Principal Signature"
                      className="max-h-[6.5mm] max-w-[17.0mm] object-contain filter contrast-[1.2]"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
                <div className="border-t border-slate-800/15 w-full my-[1px]"></div>
                <span className="text-[3.8px] font-bold text-slate-400 uppercase tracking-wider block">Principal</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Default Legacy Graphic template front side
    return (
      <div 
        className="relative w-[55mm] h-[86mm] overflow-hidden select-none bg-white"
        style={{
          width: "55mm",
          height: "86mm",
        }}
      >
        <FontStyle />

        {/* Flawless HTML-forced background template image with high contrast print compatibility */}
        <img
          src={templateFront}
          alt="ID Card Front Template Background"
          className="absolute inset-0 w-[55mm] h-[86mm] object-fill z-0"
          referrerPolicy="no-referrer"
        />

        {/* Student Photograph */}
        <img
          src={student.photoPath}
          alt="student"
          className="absolute z-10 border border-slate-200 bg-white"
          style={{
            top: "25.0mm",
            left: "5.0mm",
            width: "18.0mm",
            height: "22.0mm",
            objectFit: "cover",
          }}
          referrerPolicy="no-referrer"
        />

        {/* Student Name */}
        <div
          className="absolute font-bold text-black font-poppins uppercase tracking-tight break-words z-10"
          style={{
            top: "49.5mm",
            left: "5.0mm",
            width: "45.0mm",
            fontSize: student.fullName.length > 25 ? "6.2px" : student.fullName.length > 18 ? "7.4px" : "8.8px",
            lineHeight: "1.05",
          }}
          title={student.fullName}
        >
          {student.fullName}
        </div>

        {/* USN / ID No */}
        <div
          className="absolute text-slate-900 font-mono font-bold tracking-wider z-10"
          style={{
            top: "56.0mm",
            left: "5.0mm",
            fontSize: "7.5px",
          }}
        >
          {student.usn}
        </div>

        {/* Department/Course */}
        <div
          className="absolute text-slate-850 font-poppins uppercase break-words font-semibold z-10"
          style={{
            top: "60.0mm",
            left: "5.0mm",
            width: "32.0mm",
            fontSize: student.department.length > 28 ? "5.4px" : student.department.length > 20 ? "6.0px" : "6.8px",
            lineHeight: "1.1",
          }}
          title={student.department}
        >
          {student.department}
        </div>

        {/* Dynamic Signature Overlays over target areas of the template (aligned horizontally side by side) */}
        {/* Student / Card Holder signature overlay block (Bottom Left, above the Student Signature label) */}
        <div className="absolute left-[4.5mm] bottom-[14.0mm] w-[23.0mm] h-[10.5mm] z-10 flex flex-col items-center justify-end select-none">
          {student.studentSignaturePath ? (
            <img
              src={getSafeSignatureSrc(student.studentSignaturePath)}
              alt="Student Signature"
              className="max-h-[8.5mm] max-w-[23.0mm] object-contain"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="h-[8.0mm] w-[18.0mm]" />
          )}
        </div>

        {/* Principal signature overlay block (Bottom Right, above the Principal Signature label) */}
        <div className="absolute right-[4.5mm] bottom-[14.0mm] w-[23.0mm] h-[10.5mm] z-10 flex flex-col items-center justify-end select-none">
          {!isSigDefault ? (
            <img
              src={getSafeSignatureSrc(principalSignature)}
              alt="Principal Signature"
              className="max-h-[8.5mm] max-w-[23.0mm] object-contain filter brightness-[0.85] contrast-[1.15]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="h-[8.0mm] w-[18.0mm]" />
          )}
        </div>

        {/* Dynamic Front-Side Footer Overlay to integrate Role & Branch */}
        <div 
          className="absolute left-0 right-0 bottom-0 h-[12.5mm] bg-[#8B008B] flex items-center justify-center text-center z-20"
        >
          <span className="text-white font-poppins font-black text-[10.5px] uppercase tracking-widest select-none leading-none">
            {student.role === "faculty" ? "Faculty -" : (student.role === "staff" ? "Staff -" : "Student -")} {getShortBranch(student.department) || "GSSSIETW"}
          </span>
        </div>
      </div>
    );
  };

  // 2. BACK SIDE COMPONENT VIEW
  const CardBack = () => {
    const theme = colorThemes[themeColor] || colorThemes.blue;

    if (templateStyle === "legacy") {
      return (
        <div 
          className="relative w-full h-full bg-[#8B008B] select-none overflow-hidden"
          style={{ width: "55mm", height: "86mm" }}
        >
          <FontStyle />

          {/* Header top back: BLOOD GROUP and USN Identification */}
          <div className="text-center text-white font-poppins font-black text-[9.0px] uppercase tracking-wider pt-[1.5mm] pb-[1px] flex-shrink-0 select-none">
            BLOOD GROUP - <span className="text-[10.5px] font-black">{student.bloodGroup || "O+"}</span>
          </div>

          {/* Subtle purple vertical edge lines on Back too */}
          <div className="absolute left-0 top-0 bottom-0 w-[0.35mm] bg-[#8B008B] z-30 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-[0.35mm] bg-[#8B008B] z-30 pointer-events-none" />

          {/* Back Body white nest layout (No Rounded corners, flat) */}
          <div 
            className="absolute left-[1.5mm] right-[1.5mm] top-[6.5mm] bottom-[13.5mm] bg-white overflow-hidden p-[2.2mm] select-none flex flex-col justify-between"
          >
            {/* Left Vertical ADDRESS ribbon overlay */}
            <div 
              className="absolute left-0 top-[8mm] h-[21.0mm] w-[4.5mm] bg-[#8B008B] flex items-center justify-center text-white select-none z-10"
            >
              <span 
                className="font-poppins font-black text-[6.5px] uppercase tracking-[0.25em] text-center"
                style={{ writingMode: "vertical-rl" }}
              >
                ADDRESS
              </span>
            </div>

            {/* Guardian and Address labels */}
            <div className="flex-grow flex flex-col justify-start text-left select-none relative pt-[0.2mm]">
              {/* Relation Title & Guardian name */}
              <div className="mb-[1.5mm] pl-[5.2mm] leading-normal">
                <span className="font-poppins font-bold text-slate-500 text-[8.0px] block select-none leading-tight">
                  {student.relationType || "D/o"}
                </span>
                <span 
                  className="font-poppins font-black text-slate-900 text-[9.5px] uppercase tracking-wide block select-text leading-tight mt-[1px]" 
                  title={student.guardianName || "SHIVAKUMAR L."}
                >
                  {student.guardianName || "SHIVAKUMAR L."}
                </span>
              </div>

              {/* Actual Address details */}
              <div className="pl-[5.2mm] mb-[2mm] select-text">
                <p 
                  className="font-poppins font-bold text-slate-800 text-[6.8px] leading-relaxed line-clamp-3 overflow-hidden select-text"
                  style={{ minHeight: "21px" }}
                >
                  {student.address || "No. 452, 3rd Stage, 4th Block, Gokulam, Mysuru - 570002"}
                </p>
              </div>

              {/* Contact Mobile */}
              <div className="pl-[5.2mm] leading-none mt-[0.5mm]">
                <span className="font-poppins font-bold text-slate-500 text-[5.8px] block uppercase mb-[1px] select-none leading-none">MOBILE</span>
                <span className="font-mono font-black text-slate-950 text-[9.0px] tracking-wide select-text leading-none">
                  {student.phone || "+91 9876543210"}
                </span>
              </div>
            </div>

            {/* Bottom Area: Validity tracking on left, Secure Verification QR on right */}
            <div className="flex flex-row items-end justify-between pt-[1.5mm] flex-shrink-0">
              {/* Validity years counters */}
              <div className="flex flex-col items-start leading-none select-none">
                <div className="bg-[#8B008B] text-white font-poppins font-black text-[6.2px] uppercase tracking-wider px-[1.5mm] py-[1.2px] select-none w-fit">
                  VALIDITY
                </div>
                
                <div className="flex flex-col items-start text-left pl-[0.5px] space-y-[2.8px] mt-[1.5mm] select-none">
                  <div className="flex items-center gap-[1.2mm] font-poppins font-black text-[#8B008B] text-[6.0px] leading-none">
                    <span className="w-[3mm]">I</span>
                    <span className="font-bold text-slate-600 text-[5.5px]">YR:</span>
                    <span className="text-slate-350 font-medium select-none tracking-tighter">__________</span>
                  </div>
                  <div className="flex items-center gap-[1.2mm] font-poppins font-black text-[#8B008B] text-[6.0px] leading-none">
                    <span className="w-[3mm]">II</span>
                    <span className="font-bold text-slate-600 text-[5.5px]">YR:</span>
                    <span className="text-slate-350 font-medium select-none tracking-tighter">__________</span>
                  </div>
                  <div className="flex items-center gap-[1.2mm] font-poppins font-black text-[#8B008B] text-[6.0px] leading-none">
                    <span className="w-[3mm]">III</span>
                    <span className="font-bold text-slate-600 text-[5.5px]">YR:</span>
                    <span className="text-slate-350 font-medium select-none tracking-tighter">__________</span>
                  </div>
                  <div className="flex items-center gap-[1.2mm] font-poppins font-black text-[#8B008B] text-[6.0px] leading-none">
                    <span className="w-[3mm]">IV</span>
                    <span className="font-bold text-slate-600 text-[5.5px]">YR:</span>
                    <span className="text-slate-350 font-medium select-none tracking-tighter">__________</span>
                  </div>
                </div>
              </div>

              {/* Secure QR validation portal */}
              <div 
                className={`flex-shrink-0 flex flex-col items-center justify-end pb-[0.2mm] pr-[0.8mm] ${
                  onQRClick ? "cursor-pointer hover:scale-103 active:scale-97 transition-all" : ""
                }`}
                onClick={() => onQRClick && onQRClick(student.usn)}
                title={onQRClick ? "Simulate Scanner Gateway Link" : undefined}
              >
                {student.qrPath ? (
                  <div className="flex flex-col items-center gap-[1px]">
                    <div className="p-[0.5px] bg-white border border-[#8B008B]/15 shadow-sm">
                      <img
                        src={student.qrPath}
                        alt="Scan QR validation"
                        className="w-[18.5mm] h-[18.5mm]"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="font-mono font-black text-slate-900 text-[5.5px] tracking-normal uppercase select-text leading-none mt-[1px] block">
                      {student.usn}
                    </span>
                  </div>
                ) : (
                  <div className="w-[18.5mm] h-[18.5mm] bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-[4px]">
                    No QR Link
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Institutional Recovery Return details footer */}
          <div 
            className="absolute left-0 right-0 bottom-0 h-[13.0mm] bg-gradient-to-r from-[#9800AA] to-[#7A008C] text-center px-[1.5mm] pt-[1.2mm] flex flex-col items-center leading-normal"
          >
            <span className="text-white italic font-bold text-[5.6px] block select-none leading-none">
              If found please return to
            </span>
            <span className="text-white font-poppins font-black text-[5.6px] uppercase tracking-normal block mt-[0.8px] leading-tight select-none">
              GSSS Institute of Engineering & Technology for Women,
            </span>
            <span className="text-white font-poppins font-black text-[5.6px] uppercase tracking-wider block leading-tight select-none mt-[0.2px]">
              MYSURU.
            </span>
            <p className="text-slate-100 font-bold text-[4.8px] leading-none select-none mt-[1.2px] tracking-wider font-mono">
              Ph: 0821-4257304 / 2581304 / 2977306
            </p>
          </div>
        </div>
      );
    }

    if (templateStyle === "tech-dark") {
      return (
        <div 
          className="relative w-full h-full bg-[#0B0F19] text-white select-none overflow-hidden border border-slate-800"
          style={{ width: "55mm", height: "86mm" }}
        >
          <FontStyle />
          {/* Watermark Background */}
          <div className="absolute inset-0 z-0 opacity-[0.04] select-none filter desaturate invert pointer-events-none">
            <img src={gsssBuilding} className="w-full h-full object-cover" alt="monument" />
          </div>

          {/* Radial back glow */}
          <div className="absolute bottom-[10mm] right-[5mm] w-[40mm] h-[40mm] z-0 rounded-full blur-[30px] opacity-[0.2] pointer-events-none"
               style={{ background: `radial-gradient(circle, ${theme.primary} 0%, transparent 70%)` }}></div>

          <div className="text-center text-slate-400 font-mono font-bold text-[8.0px] uppercase tracking-widest pt-[2.0mm] pb-[2px] border-b border-slate-800">
            SYS NODE ID • <span className="font-bold text-white">{student.bloodGroup || "O+"}</span>
          </div>

          <div className="absolute left-[1.5mm] right-[1.5mm] top-[7.5mm] bottom-[13.5mm] bg-slate-950/80 backdrop-blur-sm border border-slate-850/80 p-[2.2mm] select-none flex flex-col justify-between rounded-md">
            <div className="flex-grow flex flex-col justify-start text-left relative pt-[0.2mm] space-y-1.5">
              <div>
                <span className="font-mono text-slate-500 text-[6.5px] uppercase block tracking-wider">{student.relationType || "D/O"}</span>
                <span className="font-space font-bold text-white text-[9.0px] uppercase tracking-wider block leading-tight">{student.guardianName || "SHIVAKUMAR L."}</span>
              </div>

              <div>
                <span className="font-mono text-slate-500 text-[6.5px] uppercase block tracking-wider">SECURE ADDR</span>
                <p className="font-mono text-slate-350 text-[6.2px] leading-relaxed line-clamp-3 overflow-hidden select-text">
                  {student.address || "No. 452, 3rd Stage, 4th Block, Gokulam, Mysuru - 570002"}
                </p>
              </div>

              <div>
                <span className="font-mono text-slate-500 text-[6.5px] uppercase block tracking-wider">MOBILE COMMS</span>
                <span className="font-mono font-bold text-slate-200 text-[8.0px] tracking-widest block">{student.phone || "+91 9876543210"}</span>
              </div>
            </div>

            <div className="flex flex-row items-end justify-between pt-[1.0mm] border-t border-slate-900/60 mt-1">
              <div className="flex flex-col items-start leading-none select-none">
                <span className="text-slate-405 font-mono text-[5.8px] tracking-wider uppercase font-bold">VALIDITY RANGE</span>
                <div className="flex flex-col items-start text-left space-y-[2px] mt-[1.2mm]">
                  {["I", "II", "III", "IV"].map((yr) => (
                    <div key={yr} className="flex items-center gap-[1.5mm] font-mono text-[5.5px] leading-none text-slate-500">
                      <span className="w-[3.5mm] text-slate-400 font-bold">{yr}</span>
                      <span className="text-[5.0px]">YR:</span>
                      <span className="text-slate-650 font-bold select-none">[ OK ]</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`flex-shrink-0 flex flex-col items-center justify-end pb-[0.2mm] pr-[0.8mm] ${onQRClick ? "cursor-pointer" : ""}`} onClick={() => onQRClick && onQRClick(student.usn)}>
                {student.qrPath && (
                  <div className="flex flex-col items-center gap-[1.5px]">
                    <div className="p-[0.8px] bg-slate-900 border border-slate-700 shadow-lg rounded-sm" style={{ boxShadow: `0 0 6px ${theme.glow}` }}>
                      <img src={student.qrPath} alt="Scan QR" className="w-[17.5mm] h-[17.5mm] filter brightness-[1.1] contrast-[1.1]" referrerPolicy="no-referrer" />
                    </div>
                    <span className="font-mono text-slate-400 text-[5.0px] tracking-wide uppercase select-text leading-none mt-[1.5px] block">{student.usn}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="absolute left-0 right-0 bottom-0 h-[13.0mm] bg-slate-950 border-t border-slate-900 text-center px-[1.5mm] pt-[1.2mm] flex flex-col items-center leading-normal">
            <span className="text-slate-500 italic text-[5.2px] block leading-none">Institutional Return Directory</span>
            <span className="text-slate-300 font-space font-bold text-[5.5px] uppercase tracking-wider block mt-[0.8px] leading-tight">GSSS Institute of Engineering & Tech for Women</span>
            <p className="text-slate-450 font-mono text-[5.0px] leading-none mt-[1.2px] tracking-wider" style={{ color: theme.border }}>Ph: 0821-4257304 / 2581304</p>
          </div>
        </div>
      );
    }

    if (templateStyle === "gradient") {
      return (
        <div 
          className={`relative w-full h-full select-none overflow-hidden font-outfit bg-gradient-to-br ${theme.gradient}`}
          style={{ width: "55mm", height: "86mm" }}
        >
          <FontStyle />
          {/* Watermark Background */}
          <div className="absolute inset-0 z-0 opacity-[0.08] select-none filter desaturate mix-blend-overlay pointer-events-none">
            <img src={gsssBuilding} className="w-full h-full object-cover" alt="monument" />
          </div>

          <div className="absolute inset-[1.8mm] bg-white/75 backdrop-blur-md border border-white/35 shadow-sm p-[2.2mm] flex flex-col justify-between">
            <div className="text-center text-slate-800 font-outfit font-black text-[8.5px] uppercase tracking-wider pb-[2px] border-b border-slate-800/10">
              BLOOD GROUP - <span className="text-slate-900">{student.bloodGroup || "O+"}</span>
            </div>

            <div className="flex-grow flex flex-col justify-start text-left relative pt-[1.2mm] space-y-1">
              <div>
                <span className="font-outfit text-slate-500 text-[5.5px] font-bold uppercase block">{student.relationType || "D/O"}</span>
                <span className="font-outfit font-black text-slate-850 text-[8.5px] uppercase block leading-tight">{student.guardianName || "SHIVAKUMAR L."}</span>
              </div>

              <div>
                <span className="font-outfit text-slate-500 text-[5.5px] font-bold uppercase block">PERMANENT ADDRESS</span>
                <p className="font-outfit text-slate-750 text-[6.5px] leading-relaxed line-clamp-3 overflow-hidden select-text">
                  {student.address || "No. 452, 3rd Stage, 4th Block, Gokulam, Mysuru - 570002"}
                </p>
              </div>

              <div>
                <span className="font-outfit text-slate-500 text-[5.5px] font-bold uppercase block">PHONE CONTACT</span>
                <span className="font-mono text-slate-800 font-bold text-[7.8px] block">{student.phone || "+91 9876543210"}</span>
              </div>
            </div>

            <div className="flex flex-row items-end justify-between pt-[1.0mm] border-t border-slate-800/10">
              <div className="flex flex-col items-start leading-none select-none">
                <span className="text-slate-555 font-outfit text-[5.5px] font-bold uppercase tracking-wider block">VALIDITY</span>
                <div className="flex flex-col items-start text-left space-y-[2px] mt-[1.0mm]">
                  {["I", "II", "III", "IV"].map((yr) => (
                    <div key={yr} className="flex items-center gap-[1.2mm] font-outfit text-[5.8px] leading-none text-slate-650 font-bold">
                      <span className="w-[3.5mm] text-slate-800 font-black">{yr}</span>
                      <span className="text-[5.0px]">YR:</span>
                      <span className="text-slate-350 tracking-tighter">__________</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`flex-shrink-0 flex flex-col items-center justify-end pb-[0.2mm] pr-[0.8mm] ${onQRClick ? "cursor-pointer animate-pulse" : ""}`} onClick={() => onQRClick && onQRClick(student.usn)}>
                {student.qrPath && (
                  <div className="flex flex-col items-center gap-[1px]">
                    <div className="p-[0.5px] bg-white border border-slate-800/10 shadow-sm rounded-sm">
                      <img src={student.qrPath} alt="Scan QR" className="w-[17.5mm] h-[17.5mm]" referrerPolicy="no-referrer" />
                    </div>
                    <span className="font-mono text-slate-800 text-[5.0px] font-bold tracking-wide uppercase select-text leading-none mt-[1.2px] block">{student.usn}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Default Academic & Classic Light layout back card
    const headerBgColor = templateStyle === "academic" ? theme.primary : "#8B008B";
    const accentLineColor = templateStyle === "academic" ? theme.primary : "#8B008B";
    const textAccentColor = templateStyle === "academic" ? theme.text : "#8B008B";

    return (
      <div 
        className="relative w-full h-full bg-white select-none overflow-hidden"
        style={{ width: "55mm", height: "86mm" }}
      >
        <FontStyle />
        {/* Watermark Background */}
        {templateStyle === "academic" && (
          <div className="absolute inset-0 z-0 opacity-[0.08] select-none filter desaturate pointer-events-none">
            <img src={gsssBuilding} className="w-full h-full object-cover" alt="monument" />
          </div>
        )}

        {/* Header top back: BLOOD GROUP and USN Identification */}
        <div className="text-center text-white font-poppins font-black text-[9.0px] uppercase tracking-wider pt-[1.5mm] pb-[1px] flex-shrink-0 select-none"
             style={{ backgroundColor: headerBgColor }}>
          BLOOD GROUP - <span className="text-[10.5px] font-black">{student.bloodGroup || "O+"}</span>
        </div>

        <div className="absolute left-0 top-0 bottom-0 w-[0.35mm] z-30 pointer-events-none" style={{ backgroundColor: accentLineColor }} />
        <div className="absolute right-0 top-0 bottom-0 w-[0.35mm] z-30 pointer-events-none" style={{ backgroundColor: accentLineColor }} />

        {/* Back Body white nest layout */}
        <div 
          className="absolute left-[1.5mm] right-[1.5mm] top-[6.5mm] bottom-[13.5mm] bg-white overflow-hidden p-[2.2mm] select-none flex flex-col justify-between"
        >
          {/* Left ADDRESS ribbon overlay */}
          <div 
            className="absolute left-0 top-[8mm] h-[21.0mm] w-[4.5mm] flex items-center justify-center text-white select-none z-10"
            style={{ backgroundColor: accentLineColor }}
          >
            <span 
              className="font-poppins font-black text-[6.5px] uppercase tracking-[0.25em] text-center"
              style={{ writingMode: "vertical-rl" }}
            >
              ADDRESS
            </span>
          </div>

          {/* Guardian and Address labels */}
          <div className="flex-grow flex flex-col justify-start text-left select-none relative pt-[0.2mm]">
            {/* Relation Title & Guardian name */}
            <div className="mb-[1.5mm] pl-[5.2mm] leading-normal">
              <span className="font-poppins font-bold text-slate-500 text-[8.0px] block select-none leading-tight">
                {student.relationType || "D/o"}
              </span>
              <span 
                className="font-poppins font-black text-slate-900 text-[9.5px] uppercase tracking-wide block select-text leading-tight mt-[1px]" 
                title={student.guardianName || "SHIVAKUMAR L."}
              >
                {student.guardianName || "SHIVAKUMAR L."}
              </span>
            </div>

            {/* Actual Address details */}
            <div className="pl-[5.2mm] mb-[2mm] select-text">
              <p 
                className="font-poppins font-bold text-slate-800 text-[6.8px] leading-relaxed line-clamp-3 overflow-hidden select-text"
                style={{ minHeight: "21px" }}
              >
                {student.address || "No. 452, 3rd Stage, 4th Block, Gokulam, Mysuru - 570002"}
              </p>
            </div>

            {/* Contact Mobile */}
            <div className="pl-[5.2mm] leading-none mt-[0.5mm]">
              <span className="font-poppins font-bold text-slate-500 text-[5.8px] block uppercase mb-[1px] select-none leading-none">MOBILE</span>
              <span className="font-mono font-black text-slate-950 text-[9.0px] tracking-wide select-text leading-none">
                {student.phone || "+91 9876543210"}
              </span>
            </div>
          </div>

          {/* Bottom Area: Validity tracking on left, Secure Verification QR on right */}
          <div className="flex flex-row items-end justify-between pt-[1.5mm] flex-shrink-0">
            {/* Validity years counters */}
            <div className="flex flex-col items-start leading-none select-none">
              <div className="text-white font-poppins font-black text-[6.2px] uppercase tracking-wider px-[1.5mm] py-[1.2px] select-none w-fit"
                   style={{ backgroundColor: accentLineColor }}>
                VALIDITY
              </div>
              
              <div className="flex flex-col items-start text-left pl-[0.5px] space-y-[2.8px] mt-[1.5mm] select-none">
                {["I", "II", "III", "IV"].map((yr) => (
                  <div key={yr} className="flex items-center gap-[1.2mm] font-poppins font-black text-[6.0px] leading-none"
                       style={{ color: textAccentColor }}>
                    <span className="w-[3mm]">{yr}</span>
                    <span className="font-bold text-slate-600 text-[5.5px]">YR:</span>
                    <span className="text-slate-350 font-medium select-none tracking-tighter">__________</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Secure QR validation portal */}
            <div 
              className={`flex-shrink-0 flex flex-col items-center justify-end pb-[0.2mm] pr-[0.8mm] ${
                onQRClick ? "cursor-pointer hover:scale-103 active:scale-97 transition-all" : ""
              }`}
              onClick={() => onQRClick && onQRClick(student.usn)}
            >
              {student.qrPath ? (
                <div className="flex flex-col items-center gap-[1px]">
                  <div className="p-[0.5px] bg-white border shadow-sm" style={{ borderColor: `${accentLineColor}25` }}>
                    <img
                      src={student.qrPath}
                      alt="Scan QR validation"
                      className="w-[18.5mm] h-[18.5mm]"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="font-mono font-black text-slate-900 text-[5.5px] tracking-normal uppercase select-text leading-none mt-[1px] block">
                    {student.usn}
                  </span>
                </div>
              ) : (
                <div className="w-[18.5mm] h-[18.5mm] bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-[4px]">
                  No QR Link
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Institutional Recovery Return details footer */}
        <div 
          className="absolute left-0 right-0 bottom-0 h-[13.0mm] text-center px-[1.5mm] pt-[1.2mm] flex flex-col items-center leading-normal"
          style={{
            background: templateStyle === "academic" 
              ? `linear-gradient(to right, ${theme.primary}, ${theme.dark})`
              : `linear-gradient(to right, #9800AA, #7A008C)`
          }}
        >
          <span className="text-white italic font-bold text-[5.6px] block select-none leading-none">
            If found please return to
          </span>
          <span className="text-white font-poppins font-black text-[5.6px] uppercase tracking-normal block mt-[0.8px] leading-tight select-none">
            GSSS Institute of Engineering & Technology for Women,
          </span>
          <span className="text-white font-poppins font-black text-[5.6px] uppercase tracking-wider block leading-tight select-none mt-[0.2px]">
            MYSURU.
          </span>
          <p className="text-slate-100 font-bold text-[4.8px] leading-none select-none mt-[1.2px] tracking-wider font-mono">
            Ph: 0821-4257304 / 2581304 / 2977306
          </p>
        </div>
      </div>
    );
  };

  // A. Static Print Mode Front side
  if (forcedSide === "front") {
    return (
      <div className="flex flex-col items-center">
        <div 
          id={`id-card-render-${student.usn}-front`}
          className="relative print:shadow-none print:m-0 print:p-0 my-4 border border-slate-300 rounded-none overflow-hidden select-none"
          style={{ width: "55mm", height: "86mm", minWidth: "55mm", minHeight: "86mm" }}
        >
          <CardFront />
        </div>
      </div>
    );
  }

  // B. Static Print Mode Back side
  if (forcedSide === "back") {
    return (
      <div className="flex flex-col items-center">
        <div 
          id={`id-card-render-${student.usn}-back`}
          className="relative print:shadow-none print:m-0 print:p-0 my-4 border border-slate-300 rounded-none overflow-hidden select-none"
          style={{ width: "55mm", height: "86mm", minWidth: "55mm", minHeight: "86mm" }}
        >
          <CardBack />
        </div>
      </div>
    );
  }

  // C. Toggleable, 3D interactive flip simulation mode
  return (
    <div className="flex flex-col items-center animate-fade-in select-none">
      <div 
        id={`id-card-render-${student.usn}`}
        className="relative print:shadow-none print:m-0 print:p-0 my-2 shadow-lg border border-slate-200/90 rounded-none overflow-visible bg-white z-10"
        style={{ width: "55mm", height: "86mm", minWidth: "55mm", minHeight: "86mm", perspective: "1000px" }}
      >
        {/* Quick Flip Action button trigger */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsFlippedLocal(!isFlippedLocal);
          }}
          className="absolute top-[2.2mm] right-[2.2mm] bg-black/85 hover:bg-black text-white p-1 rounded-full text-xs font-semibold flex items-center justify-center transition-all shadow-md z-45 print:hidden cursor-pointer w-6 h-6 animate-pulse"
          id={`quick-flip-${student.id}`}
          title="Flip ID Card View"
        >
          <RefreshCw className="w-3 h-3 text-slate-100" />
        </button>

        {/* 3D Transform Flipper container */}
        <div
          onClick={() => setIsFlippedLocal(!isFlippedLocal)}
          className={`w-full h-full relative transition-transform duration-700 transform-style-3d ${
            isFlipped ? "rotate-y-180" : ""
          } cursor-pointer`}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* FRONT Side view panel */}
          <div
            className="absolute inset-0 w-full h-full bg-white backface-hidden overflow-hidden"
            style={{ backfaceVisibility: "hidden" }}
          >
            <CardFront />
          </div>

          {/* BACK Side view panel */}
          <div
            className="absolute inset-0 w-full h-full bg-[#8B008B] backface-hidden overflow-hidden rotate-y-180"
            style={{ backfaceVisibility: "hidden" }}
          >
            <CardBack />
          </div>
        </div>
      </div>

      <p className="text-[8.5px] text-slate-500 font-bold flex items-center justify-center gap-1 mt-1.5 select-none transition-all hover:text-slate-700">
        <RefreshCw className="w-2.5 h-2.5 text-[#8B008B]" />
        <span>Click card to flip and view secure back side</span>
      </p>
    </div>
  );
};
