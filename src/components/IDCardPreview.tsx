import React, { useState } from "react";
import { Student } from "../types";
import { StudentCard } from "./StudentCard";
import { Printer, Download, Sparkles, ChevronLeft, Calendar, FileCheck, RefreshCw, Layout } from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import JSZip from "jszip";

interface IDCardPreviewProps {
  student: Student;
  principalSignature: string;
  onBack: () => void;
  onMarkPrinted: (id: string) => void;
  onQRClick?: (usn: string) => void;
}

export const IDCardPreview: React.FC<IDCardPreviewProps> = ({
  student,
  principalSignature,
  onBack,
  onMarkPrinted,
  onQRClick
}) => {
  const [themeColor, setThemeColor] = useState<"blue" | "emerald" | "violet" | "rose" | "amber" | "slate">("blue");
  const [templateStyle, setTemplateStyle] = useState<"legacy" | "academic" | "minimalist" | "tech-dark" | "gradient">("legacy");
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingPNG, setIsExportingPNG] = useState(false);
  const [isExportingJPG, setIsExportingJPG] = useState(false);
  const [showPrintConfirm, setShowPrintConfirm] = useState(false);
  const [viewMode, setViewMode] = useState<"interactive" | "side-by-side">("interactive");

  // Helper to extract styling and clean CSS oklch/oklab styles so html2canvas doesn't crash or ignore colors
  const runCSSCleanup = () => {
    const oklchToHsl = (lStr: string, cStr: string, hStr: string, opacity?: string): string => {
      try {
        let l = parseFloat(lStr);
        if (lStr.includes('%')) {
          l = l / 100;
        }
        let c = parseFloat(cStr);
        let h = parseFloat(hStr);
        
        const saturation = Math.min(100, Math.max(0, Math.round(c * 250)));
        const lightness = Math.min(100, Math.max(0, Math.round(l * 100)));
        const hue = Math.round(h || 0);
        
        if (opacity) {
          const cleanOpacity = opacity.trim().endsWith('%') ? parseFloat(opacity) / 100 : parseFloat(opacity);
          return `hsla(${hue}, ${saturation}%, ${lightness}%, ${cleanOpacity})`;
        } else {
          return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        }
      } catch (e) {
        return "rgb(120, 120, 120)";
      }
    };

    const oklabToHsl = (lStr: string, aStr: string, bStr: string, opacity?: string): string => {
      try {
        let l = parseFloat(lStr);
        if (lStr.includes('%')) {
          l = l / 100;
        }
        let a = parseFloat(aStr);
        let b = parseFloat(bStr);
        
        let hue = Math.round((Math.atan2(b, a) * 180) / Math.PI);
        if (hue < 0) hue += 360;
        
        const chroma = Math.sqrt(a * a + b * b);
        const saturation = Math.min(100, Math.max(0, Math.round(chroma * 250)));
        const lightness = Math.min(100, Math.max(0, Math.round(l * 100)));
        
        if (opacity) {
          const cleanOpacity = opacity.trim().endsWith('%') ? parseFloat(opacity) / 100 : parseFloat(opacity);
          return `hsla(${hue}, ${saturation}%, ${lightness}%, ${cleanOpacity})`;
        } else {
          return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        }
      } catch (e) {
        return "rgb(120, 120, 120)";
      }
    };

    const cleanStylesInText = (cssText: string): string => {
      if (!cssText) return cssText;
      let res = cssText;
      
      // Replace oklch(L C H / A) and oklch(L C H)
      res = res.replace(/oklch\(\s*([0-9.%]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*[\/]\s*([0-9.%]+))?\s*\)/gi, (match, l, c, h, a) => {
        return oklchToHsl(l, c, h, a);
      });
      
      // Replace oklab(L A B / A) and oklab(L A B)
      res = res.replace(/oklab\(\s*([0-9.%]+)\s+([0-9.-]+)\s+([0-9.-]+)(?:\s*[\/]\s*([0-9.%]+))?\s*\)/gi, (match, l, aVal, bVal, a) => {
        return oklabToHsl(l, aVal, bVal, a);
      });

      // Replace color(oklch ...) and color(oklab ...)
      res = res.replace(/color\((oklch|oklab)\s+([^)]+)\)/gi, (match, type, content) => {
        try {
          const cleanParts = content.replace(/\s*\/\s*/g, ' ').trim().split(/\s+/);
          const [l, param2, param3, opacity] = cleanParts;
          if (!l || !param2 || !param3) return match;
          if (type.toLowerCase() === 'oklch') {
            return oklchToHsl(l, param2, param3, opacity);
          } else {
            return oklabToHsl(l, param2, param3, opacity);
          }
        } catch (e) {
          return match;
        }
      });
      
      return res;
    };

    let combinedCssText = "";
    const originalSheetsConfig: { sheet: CSSStyleSheet; disabled: boolean }[] = [];
    
    try {
      Array.from(document.styleSheets).forEach((sheet) => {
        try {
          originalSheetsConfig.push({ sheet, disabled: sheet.disabled });
          
          let rulesString = "";
          try {
            const rules = sheet.cssRules || sheet.rules;
            if (rules) {
              for (let i = 0; i < rules.length; i++) {
                rulesString += rules[i].cssText + "\n";
              }
            }
          } catch (cssError) {
            const node = sheet.ownerNode;
            if (node && node.nodeName === "STYLE") {
              rulesString = (node as HTMLStyleElement).textContent || "";
            }
          }
          
          if (rulesString) {
            combinedCssText += rulesString + "\n";
          }
        } catch (sheetErr) {
          // ignore parsing error
        }
      });
    } catch (outerErr) {
      console.warn("Could not compile stylesheets", outerErr);
    }

    const tempStyleEl = document.createElement("style");
    tempStyleEl.id = "clean-pdf-styles-patch";
    tempStyleEl.textContent = cleanStylesInText(combinedCssText);
    document.head.appendChild(tempStyleEl);

    originalSheetsConfig.forEach(({ sheet }) => {
      try {
        sheet.disabled = true;
      } catch (err) {}
    });

    const originalGetComputedStyle = window.getComputedStyle;
    window.getComputedStyle = function (elt, pseudoElt) {
      const style = originalGetComputedStyle(elt, pseudoElt);
      return new Proxy(style, {
        get(target, prop) {
          if (prop === 'getPropertyValue') {
            return function (propertyName: string) {
              const val = target.getPropertyValue(propertyName);
              return cleanStylesInText(val);
            };
          }
          const val = target[prop as any] as any;
          if (typeof val === 'string') {
            return cleanStylesInText(val);
          }
          if (typeof val === 'function') {
            return val.bind(target);
          }
          return val;
        }
      });
    };

    return {
      tempStyleEl,
      restore: () => {
        window.getComputedStyle = originalGetComputedStyle;
        originalSheetsConfig.forEach(({ sheet, disabled }) => {
          try {
            sheet.disabled = disabled;
          } catch (err) {}
        });
        if (tempStyleEl.parentNode) {
          tempStyleEl.parentNode.removeChild(tempStyleEl);
        }
      }
    };
  };

  // Download card as PNG format (separate Front and Back files)
  const exportCardToPNG = async () => {
    setIsExportingPNG(true);
    const frontEl = document.getElementById(`id-card-render-${student.usn}-front`);
    const backEl = document.getElementById(`id-card-render-${student.usn}-back`);
    if (!frontEl || !backEl) {
      setIsExportingPNG(false);
      return;
    }

    const patch = runCSSCleanup();

    try {
      // 1. Export Front Side
      const canvasFront = await html2canvas(frontEl, {
        scale: 4, // 4x high intensity supersampling
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: null
      });

      const imgDataFront = canvasFront.toDataURL("image/png");
      const filenameFront = `ID_Card_${student.usn}_Front_${student.fullName.replace(/\s+/g, "_")}.png`;
      const anchorFront = document.createElement("a");
      anchorFront.href = imgDataFront;
      anchorFront.download = filenameFront;
      document.body.appendChild(anchorFront);
      anchorFront.click();
      document.body.removeChild(anchorFront);

      // Brief delay to allow browser to spawn first file download safely before starting next capture
      await new Promise((resolve) => setTimeout(resolve, 250));

      // 2. Export Back Side
      const canvasBack = await html2canvas(backEl, {
        scale: 4,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: null
      });

      const imgDataBack = canvasBack.toDataURL("image/png");
      const filenameBack = `ID_Card_${student.usn}_Back_${student.fullName.replace(/\s+/g, "_")}.png`;
      const anchorBack = document.createElement("a");
      anchorBack.href = imgDataBack;
      anchorBack.download = filenameBack;
      document.body.appendChild(anchorBack);
      anchorBack.click();
      document.body.removeChild(anchorBack);

      onMarkPrinted(student.id);
    } catch (err) {
      console.error("PNG render failed", err);
    } finally {
      patch.restore();
      setIsExportingPNG(false);
    }
  };

  // Download card as JPG format bundled inside a ZIP package
  const exportCardToJPG = async () => {
    setIsExportingJPG(true);
    const frontEl = document.getElementById(`id-card-render-${student.usn}-front`);
    const backEl = document.getElementById(`id-card-render-${student.usn}-back`);
    if (!frontEl || !backEl) {
      setIsExportingJPG(false);
      return;
    }

    const patch = runCSSCleanup();

    try {
      // 1. Export Front Side Canvas
      const canvasFront = await html2canvas(frontEl, {
        scale: 4, // 4x high intensity supersampling for print quality
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: "#ffffff" // JPEG fallback background
      });

      const imgDataFront = canvasFront.toDataURL("image/jpeg", 0.95);
      const base64Front = imgDataFront.split(',')[1];

      // 2. Export Back Side Canvas
      const canvasBack = await html2canvas(backEl, {
        scale: 4,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: "#ffffff"
      });

      const imgDataBack = canvasBack.toDataURL("image/jpeg", 0.95);
      const base64Back = imgDataBack.split(',')[1];

      // 3. Package images into a single ZIP file using JSZip
      const zip = new JSZip();
      const safeName = student.fullName.replace(/\s+/g, "_");
      const filenameFront = `ID_Card_${student.usn}_Front_${safeName}.jpg`;
      const filenameBack = `ID_Card_${student.usn}_Back_${safeName}.jpg`;

      zip.file(filenameFront, base64Front, { base64: true });
      zip.file(filenameBack, base64Back, { base64: true });

      // Generate the zipped blob
      const zipBlob = await zip.generateAsync({ type: "blob" });

      // Create download trigger
      const zipFilename = `ID_Card_${student.usn}_${safeName}_JPGs.zip`;
      const anchor = document.createElement("a");
      anchor.href = URL.createObjectURL(zipBlob);
      anchor.download = zipFilename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(anchor.href);

      onMarkPrinted(student.id);
    } catch (err) {
      console.error("JPG ZIP render failed", err);
    } finally {
      patch.restore();
      setIsExportingJPG(false);
    }
  };

  // High density PDF export helper utilizing html2canvas and jsPDF to generate a 2-page PDF
  const exportCardToPDF = async () => {
    setIsExporting(true);
    const frontEl = document.getElementById(`id-card-render-${student.usn}-front`);
    const backEl = document.getElementById(`id-card-render-${student.usn}-back`);
    if (!frontEl || !backEl) {
      setIsExporting(false);
      return;
    }

    const patch = runCSSCleanup();

    try {
      // 1. Capture Front Side canvas
      const canvasFront = await html2canvas(frontEl, {
        scale: 4,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: null
      });

      // 2. Capture Back Side canvas
      const canvasBack = await html2canvas(backEl, {
        scale: 4,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: null
      });

      const imgFront = canvasFront.toDataURL("image/png");
      const imgBack = canvasBack.toDataURL("image/png");
      
      // Standard Portrait Card Dimensions are 55mm width by 86mm height
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [55, 86]
      });

      // Page 1 is Front
      pdf.addImage(imgFront, "PNG", 0, 0, 55, 86, undefined, "FAST");
      
      // Page 2 is Back
      pdf.addPage([55, 86], "portrait");
      pdf.addImage(imgBack, "PNG", 0, 0, 55, 86, undefined, "FAST");

      pdf.save(`ID_Card_${student.usn}_${student.fullName.replace(/\s+/g, "_")}.pdf`);
      
      // Notify database that card generated as PDF and marked
      onMarkPrinted(student.id);
    } catch (err) {
      console.error("PDF generation failed", err);
    } finally {
      patch.restore();
      setIsExporting(false);
    }
  };

  // Instant trigger for browser printing layout
  const handlePrint = () => {
    setShowPrintConfirm(true);
  };

  const executePrint = () => {
    setShowPrintConfirm(false);
    setTimeout(() => {
      window.print();
      onMarkPrinted(student.id);
    }, 150);
  };

  return (
    <div className="space-y-6">
      
      {/* Upper options bar review */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-slate-500 hover:text-slate-800 text-xs font-bold transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back to Registry</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Theme card swappers */}
          <div className="flex items-center bg-slate-100 border p-1 rounded-lg gap-1.5 mr-2">
            {(["blue", "emerald", "violet", "rose", "amber", "slate"] as const).map((color) => {
              const dots = {
                blue: "bg-blue-600",
                emerald: "bg-emerald-600",
                violet: "bg-violet-600",
                rose: "bg-rose-600",
                amber: "bg-amber-500",
                slate: "bg-slate-700"
              };
              return (
                <button
                  key={color}
                  onClick={() => setThemeColor(color)}
                  className={`w-5 h-5 rounded-full ${dots[color]} border-2 transition-all cursor-pointer ${
                    themeColor === color ? "border-slate-900 scale-110 shadow" : "border-white hover:scale-105"
                  }`}
                  title={`Swap theme to ${color}`}
                ></button>
              );
            })}
          </div>

          {/* Template design selector */}
          <div className="flex items-center bg-slate-100 border border-slate-200 p-1 rounded-lg gap-1 mr-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 px-1 font-mono">Template:</span>
            <select
              value={templateStyle}
              onChange={(e) => setTemplateStyle(e.target.value as any)}
              className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px] font-bold text-slate-800 focus:outline-none cursor-pointer h-7"
            >
              <option value="legacy">Legacy Graphic</option>
              <option value="academic">Academic Vector</option>
              <option value="minimalist">Minimalist Clean</option>
              <option value="tech-dark">Tech Glow Dark</option>
              <option value="gradient">Creative Gradient</option>
            </select>
          </div>

          {/* Download and print triggers */}
          <button
            onClick={exportCardToPDF}
            disabled={isExporting || isExportingPNG || isExportingJPG}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-950 text-white rounded-lg text-xs font-bold cursor-pointer transition-all disabled:opacity-50"
            title="Download multi-page PDF (Page 1 Front, Page 2 Back)"
          >
            {isExporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{isExporting ? "Compiling PDF..." : "Download 2-Page PDF"}</span>
          </button>

          <button
            onClick={exportCardToPNG}
            disabled={isExporting || isExportingPNG || isExportingJPG}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all disabled:opacity-50"
            title="Download high-density card images separately as Front and Back PNG files"
          >
            {isExportingPNG ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{isExportingPNG ? "Generating PNGs..." : "Download PNGs (Separate)"}</span>
          </button>

          <button
            onClick={exportCardToJPG}
            disabled={isExporting || isExportingPNG || isExportingJPG}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all disabled:opacity-50"
            title="Download high-density card images separately as Front and Back JPG files"
          >
            {isExportingJPG ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{isExportingJPG ? "Generating JPGs..." : "Download JPGs (Separate)"}</span>
          </button>

          <button
            onClick={handlePrint}
            disabled={isExporting || isExportingPNG || isExportingJPG}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all shadow disabled:opacity-50"
            title="Print front and back separately as two pages"
          >
            <Printer className="w-4 h-4" />
            <span>Print Layout</span>
          </button>
        </div>
      </div>

      {/* Main card stage view split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Render Stage Container Left */}
        <div className="lg:col-span-6 bg-slate-50 border border-slate-200/80 rounded-xl p-8 flex flex-col items-center justify-center min-h-[500px] shadow-inner relative overflow-hidden print:bg-transparent print:border-none print:shadow-none print:p-0">
          <div className="absolute top-3 left-3 flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase font-mono bg-white px-2.5 py-1 rounded border border-slate-250 no-print">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>CR-80 Smart Card Visual Sandbox</span>
          </div>

          {/* View Toggle Bar (no-print) */}
          <div className="flex bg-slate-200/85 rounded-lg p-0.5 mt-6 mb-2 no-print gap-1 relative z-20">
            <button
              onClick={() => setViewMode("interactive")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-all ${
                viewMode === "interactive"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Interactive 3D Flip</span>
            </button>
            <button
              onClick={() => setViewMode("side-by-side")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-all ${
                viewMode === "side-by-side"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Layout className="w-3.5 h-3.5" />
              <span>Flat Side-by-Side</span>
            </button>
          </div>

          {/* Interactive Web Preview Stage (no-print) */}
          <div className="no-print w-full flex justify-center items-center py-4">
            {viewMode === "interactive" ? (
              <StudentCard
                student={student}
                principalSignature={principalSignature}
                themeColor={themeColor}
                templateStyle={templateStyle}
                onQRClick={onQRClick}
              />
            ) : (
              <div className="flex flex-col sm:flex-row gap-6 p-4 justify-center items-center w-full">
                {/* Front Side */}
                <div className="flex-shrink-0">
                  <StudentCard
                    student={student}
                    principalSignature={principalSignature}
                    themeColor={themeColor}
                    templateStyle={templateStyle}
                    forcedSide="front"
                    onQRClick={onQRClick}
                  />
                </div>
                {/* Back Side */}
                <div className="flex-shrink-0">
                  <StudentCard
                    student={student}
                    principalSignature={principalSignature}
                    themeColor={themeColor}
                    templateStyle={templateStyle}
                    forcedSide="back"
                    onQRClick={onQRClick}
                  />
                </div>
              </div>
            )}
          </div>

          {/* HIDDEN FLAT OFF-SCREEN ELEMENTS EXCLUSIVELY FOR CANVAS RESOLUTIONS AND PDF GENERATION */}
          <div className="absolute left-[-9999px] top-0 pointer-events-none no-print">
            <StudentCard
              student={student}
              principalSignature={principalSignature}
              themeColor={themeColor}
              templateStyle={templateStyle}
              forcedSide="front"
              onQRClick={onQRClick}
            />
            <StudentCard
              student={student}
              principalSignature={principalSignature}
              themeColor={themeColor}
              templateStyle={templateStyle}
              forcedSide="back"
              onQRClick={onQRClick}
            />
          </div>

          {/* PRINT-ONLY CONTAINER VISIBLE EXCLUSIVELY TO WINDOW.PRINT() */}
          <div className="hidden print:block print:w-full">
            <div className="print-page-break">
              <StudentCard
                student={student}
                principalSignature={principalSignature}
                themeColor={themeColor}
                templateStyle={templateStyle}
                forcedSide="front"
                onQRClick={onQRClick}
              />
            </div>
            <div className="print-page-last">
              <StudentCard
                student={student}
                principalSignature={principalSignature}
                themeColor={themeColor}
                templateStyle={templateStyle}
                forcedSide="back"
                onQRClick={onQRClick}
              />
            </div>
          </div>
        </div>

        {/* Layout details list sidebar Right */}
        <div className="lg:col-span-6 bg-white border border-slate-200/80 p-6 rounded-xl space-y-5 shadow-sm no-print">
          <div>
            <h3 className="text-base font-bold text-slate-800 uppercase tracking-wide">ID Assembly Report</h3>
            <p className="text-xs text-slate-500">Automated ledger metadata audit trail for verified QR badge</p>
          </div>

          <div className="space-y-3 pt-1">
            {/* Identity details card item */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4.5 h-4.5 text-emerald-600" />
                <span className="font-semibold text-slate-600">ID Serial (USN)</span>
              </div>
              <span className="font-mono font-bold text-slate-800 text-[13px] bg-white border border-slate-100 px-2 py-0.5 rounded shadow-sm">{student.usn}</span>
            </div>

            {/* Department detail item */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs flex justify-between items-center">
              <span className="font-semibold text-slate-600">Registrant Division</span>
              <span className="font-bold text-slate-800 text-right truncate max-w-[200px]">{student.department}</span>
            </div>

            {/* Print state tracker */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs flex justify-between items-center">
              <span className="font-semibold text-slate-600">Print Queue Status</span>
              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-extrabold ${
                student.status === "Approved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
              }`}>{student.status === "Approved" ? "Ready & Approved" : "Pending Approval"}</span>
            </div>

            {/* Date assembled */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs flex justify-between items-center">
              <span className="font-semibold text-slate-600">Data Assembly Date</span>
              <span className="font-mono text-slate-500">{new Date(student.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Warning / Notes block */}
          <div className="p-4 bg-blue-50/70 border border-blue-100 text-[11px] leading-relaxed text-blue-800 rounded-lg">
            <h5 className="font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Print Alignment Instructions
            </h5>
            <ol className="list-decimal list-inside space-y-1.5 mt-2 text-blue-700/95 font-medium">
              <li>For direct CR-80 card printers (Zebra, Fargo), set layout sizes to <strong>85.6mm x 54mm</strong>.</li>
              <li>Configure printer margins to <strong>Zero (Borderless)</strong> in your browser print dialogue.</li>
              <li>Click <strong>Flip to Back Side</strong> above to align double-sided duplex models.</li>
            </ol>
          </div>
        </div>
      </div>

      {showPrintConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 no-print">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-full bg-blue-50 text-blue-600 flex-shrink-0">
                <Printer className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">
                  Confirm Printing
                </h3>
                <p className="text-[11px] text-slate-500 leading-normal font-medium">
                  Are you sure you want to trigger the print layout for <strong className="text-slate-800 font-semibold">{student.fullName}</strong> ({student.usn})? This will update the daily printed counters in the system ledger.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowPrintConfirm(false)}
                className="px-3 py-1.5 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                onClick={executePrint}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm cursor-pointer transition-all flex items-center gap-1"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Confirm & Print</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
