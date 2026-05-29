import React, { useState } from "react";
import { Student } from "../types";
import { StudentCard } from "./StudentCard";
import { Printer, ChevronLeft, ChevronRight, Layout, Check, Info, Sparkles, Layers, Download, RefreshCw } from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

interface BulkPrintViewProps {
  students: Student[];
  principalSignature: string;
  onBack: () => void;
  onMarkPrinted: (ids: string[]) => void;
  onQRClick?: (usn: string) => void;
}

export const BulkPrintView: React.FC<BulkPrintViewProps> = ({
  students,
  principalSignature,
  onBack,
  onMarkPrinted,
  onQRClick
}) => {
  const [themeColor, setThemeColor] = useState<"blue" | "emerald" | "violet" | "rose" | "amber" | "slate">("blue");
  const [templateStyle, setTemplateStyle] = useState<"legacy" | "academic" | "minimalist" | "tech-dark" | "gradient">("legacy");
  const [cardSide, setCardSide] = useState<"front" | "back" | "both">("both");
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [showPrintConfirm, setShowPrintConfirm] = useState(false);
  const [isCompilingPDF, setIsCompilingPDF] = useState(false);
  const [isCompilingJPG, setIsCompilingJPG] = useState(false);

  // Split-Batch queue settings to prevent physical card printer buffer overflow or system lag
  const [enableBatching, setEnableBatching] = useState<boolean>(students.length > 10);
  const [batchSize, setBatchSize] = useState<number>(10);
  const [currentBatchIndex, setCurrentBatchIndex] = useState<number>(0);

  const getBatches = () => {
    if (!enableBatching) return [students];
    const chunks: Student[][] = [];
    for (let i = 0; i < students.length; i += batchSize) {
      chunks.push(students.slice(i, i + batchSize));
    }
    return chunks;
  };

  const batches = getBatches();
  const safeBatchIndex = Math.min(currentBatchIndex, Math.max(0, batches.length - 1));
  const activeBatchStudents = batches[safeBatchIndex] || [];

  const handlePrint = () => {
    setShowPrintConfirm(true);
  };

  const executePrint = () => {
    setShowPrintConfirm(false);
    setTimeout(() => {
      window.print();
      onMarkPrinted(activeBatchStudents.map((s) => s.id));
    }, 150);
  };

  const downloadBatchAsPDF = async () => {
    setIsCompilingPDF(true);
    
    const oklchToHsl = (lStr: string, cStr: string, hStr: string, opacity?: string): string => {
      try {
        let l = parseFloat(lStr);
        if (lStr.includes('%')) l = l / 100;
        let c = parseFloat(cStr);
        let h = parseFloat(hStr);
        const saturation = Math.min(100, Math.max(0, Math.round(c * 250)));
        const lightness = Math.min(100, Math.max(0, Math.round(l * 100)));
        const hue = Math.round(h || 0);
        if (opacity) {
          const cleanOpacity = opacity.trim().endsWith('%') ? parseFloat(opacity) / 100 : parseFloat(opacity);
          return `hsla(${hue}, ${saturation}%, ${lightness}%, ${cleanOpacity})`;
        }
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      } catch (e) {
        return "rgb(120, 120, 120)";
      }
    };

    const oklabToHsl = (lStr: string, aStr: string, bStr: string, opacity?: string): string => {
      try {
        let l = parseFloat(lStr);
        if (lStr.includes('%')) l = l / 100;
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
        }
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      } catch (e) {
        return "rgb(120, 120, 120)";
      }
    };

    const cleanStylesInText = (cssText: string): string => {
      if (!cssText) return cssText;
      let res = cssText;
      
      // Replace oklch(L C H / A) and oklch(L C H) using robust numerical/percentage sets
      res = res.replace(/oklch\(\s*([0-9.%\-]+)\s+([0-9.%\-]+)\s+([0-9.%\-]+)(?:\s*[\/]\s*([0-9.%\-]+))?\s*\)/gi, (match, l, c, h, a) => {
        return oklchToHsl(l, c, h, a);
      });
      
      // Replace oklab(L A B / A) and oklab(L A B) using robust numerical/percentage sets
      res = res.replace(/oklab\(\s*([0-9.%\-]+)\s+([0-9.%\-]+)\s+([0-9.%\-]+)(?:\s*[\/]\s*([0-9.%\-]+))?\s*\)/gi, (match, l, aVal, bVal, a) => {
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
              for (let i = 0; i < rules.length; i++) rulesString += rules[i].cssText + "\n";
            }
          } catch (cssError) {
            const node = sheet.ownerNode;
            if (node && node.nodeName === "STYLE") rulesString = (node as HTMLStyleElement).textContent || "";
          }
          if (rulesString) combinedCssText += rulesString + "\n";
        } catch (sheetErr) {}
      });
    } catch (outerErr) {}

    const tempStyleEl = document.createElement("style");
    tempStyleEl.id = "clean-pdf-styles-patch";
    tempStyleEl.textContent = cleanStylesInText(combinedCssText);
    document.head.appendChild(tempStyleEl);

    originalSheetsConfig.forEach(({ sheet }) => {
      try { sheet.disabled = true; } catch (err) {}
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

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [55, 86] // Exact 55mm x 86mm portrait card dimensions
      });

      let pageCount = 0;

      for (let i = 0; i < activeBatchStudents.length; i++) {
        const student = activeBatchStudents[i];
        const elementsToRender: HTMLElement[] = [];

        if (cardSide === "front" || cardSide === "both") {
          const frontEl = document.getElementById(`id-card-render-${student.usn}-front`);
          if (frontEl) elementsToRender.push(frontEl);
        }
        if (cardSide === "back" || cardSide === "both") {
          const backEl = document.getElementById(`id-card-render-${student.usn}-back`);
          if (backEl) elementsToRender.push(backEl);
        }

        for (const element of elementsToRender) {
          const canvas = await html2canvas(element, {
            scale: 4, // 4x high intensity supersampling resolution
            useCORS: true,
            allowTaint: true,
            logging: false,
            backgroundColor: null
          });

          const imgData = canvas.toDataURL("image/png");

          if (pageCount > 0) {
            pdf.addPage([55, 86], "portrait");
          }
          pdf.addImage(imgData, "PNG", 0, 0, 55, 86, undefined, "FAST");
          pageCount++;
        }
      }

      if (pageCount > 0) {
        pdf.save(`Bulk_IDs_Batch_${safeBatchIndex + 1}.pdf`);
        onMarkPrinted(activeBatchStudents.map((s) => s.id));
      }
    } catch (error) {
      console.error("Bulk PDF export error", error);
    } finally {
      window.getComputedStyle = originalGetComputedStyle;
      originalSheetsConfig.forEach(({ sheet, disabled }) => {
        try { sheet.disabled = disabled; } catch (err) {}
      });
      if (tempStyleEl.parentNode) {
        tempStyleEl.parentNode.removeChild(tempStyleEl);
      }
      setIsCompilingPDF(false);
    }
  };

  const downloadBatchAsJPGs = async () => {
    setIsCompilingJPG(true);
    
    const oklchToHsl = (lStr: string, cStr: string, hStr: string, opacity?: string): string => {
      try {
        let l = parseFloat(lStr);
        if (lStr.includes('%')) l = l / 100;
        let c = parseFloat(cStr);
        let h = parseFloat(hStr);
        const saturation = Math.min(100, Math.max(0, Math.round(c * 250)));
        const lightness = Math.min(100, Math.max(0, Math.round(l * 100)));
        const hue = Math.round(h || 0);
        if (opacity) {
          const cleanOpacity = opacity.trim().endsWith('%') ? parseFloat(opacity) / 100 : parseFloat(opacity);
          return `hsla(${hue}, ${saturation}%, ${lightness}%, ${cleanOpacity})`;
        }
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      } catch (e) {
        return "rgb(120, 120, 120)";
      }
    };

    const oklabToHsl = (lStr: string, aStr: string, bStr: string, opacity?: string): string => {
      try {
        let l = parseFloat(lStr);
        if (lStr.includes('%')) l = l / 100;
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
        }
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      } catch (e) {
        return "rgb(120, 120, 120)";
      }
    };

    const cleanStylesInText = (cssText: string): string => {
      if (!cssText) return cssText;
      let res = cssText;
      
      // Replace oklch(L C H / A) and oklch(L C H) using robust numerical/percentage sets
      res = res.replace(/oklch\(\s*([0-9.%\-]+)\s+([0-9.%\-]+)\s+([0-9.%\-]+)(?:\s*[\/]\s*([0-9.%\-]+))?\s*\)/gi, (match, l, c, h, a) => {
        return oklchToHsl(l, c, h, a);
      });
      
      // Replace oklab(L A B / A) and oklab(L A B) using robust numerical/percentage sets
      res = res.replace(/oklab\(\s*([0-9.%\-]+)\s+([0-9.%\-]+)\s+([0-9.%\-]+)(?:\s*[\/]\s*([0-9.%\-]+))?\s*\)/gi, (match, l, aVal, bVal, a) => {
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
              for (let i = 0; i < rules.length; i++) rulesString += rules[i].cssText + "\n";
            }
          } catch (cssError) {
            const node = sheet.ownerNode;
            if (node && node.nodeName === "STYLE") rulesString = (node as HTMLStyleElement).textContent || "";
          }
          if (rulesString) combinedCssText += rulesString + "\n";
        } catch (sheetErr) {}
      });
    } catch (outerErr) {}

    const tempStyleEl = document.createElement("style");
    tempStyleEl.id = "clean-pdf-styles-patch";
    tempStyleEl.textContent = cleanStylesInText(combinedCssText);
    document.head.appendChild(tempStyleEl);

    originalSheetsConfig.forEach(({ sheet }) => {
      try { sheet.disabled = true; } catch (err) {}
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

    try {
      for (let i = 0; i < activeBatchStudents.length; i++) {
        const student = activeBatchStudents[i];
        
        const sidesToRender: { elId: string; sideLabel: string }[] = [];
        if (cardSide === "front" || cardSide === "both") {
          sidesToRender.push({ elId: `id-card-render-${student.usn}-front`, sideLabel: "Front" });
        }
        if (cardSide === "back" || cardSide === "both") {
          sidesToRender.push({ elId: `id-card-render-${student.usn}-back`, sideLabel: "Back" });
        }

        for (const target of sidesToRender) {
          const element = document.getElementById(target.elId);
          if (!element) continue;

          const canvas = await html2canvas(element, {
            scale: 4, // 4x high intensity supersampling resolution
            useCORS: true,
            allowTaint: true,
            logging: false,
            backgroundColor: "#ffffff" // JPEGs don't support transparent backdrops, white stands out cleanest
          });

          const imgData = canvas.toDataURL("image/jpeg", 0.95);
          
          const filename = `ID_Card_${student.usn}_${target.sideLabel}_${student.fullName.replace(/\s+/g, "_")}.jpg`;
          const anchor = document.createElement("a");
          anchor.href = imgData;
          anchor.download = filename;
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
          
          // Introduce a short delay (150ms) to ensure continuous triggers don't block
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
      onMarkPrinted(activeBatchStudents.map((s) => s.id));
    } catch (error) {
      console.error("Bulk JPG render error", error);
    } finally {
      window.getComputedStyle = originalGetComputedStyle;
      originalSheetsConfig.forEach(({ sheet, disabled }) => {
        try { sheet.disabled = disabled; } catch (err) {}
      });
      if (tempStyleEl.parentNode) {
        tempStyleEl.parentNode.removeChild(tempStyleEl);
      }
      setIsCompilingJPG(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Options & Action Bar (Hidden during actual print) */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-250 no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 text-xs font-bold transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back to Registry</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {/* Card Side Selector */}
          <div className="flex items-center bg-slate-100 border p-1 rounded-lg gap-1">
            <button
              onClick={() => setCardSide("front")}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                cardSide === "front"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Front Only
            </button>
            <button
              onClick={() => setCardSide("back")}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                cardSide === "back"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Back Only
            </button>
            <button
              onClick={() => setCardSide("both")}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                cardSide === "both"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Front & Back Side-by-Side
            </button>
          </div>

          {/* Theme Color Selector */}
          <div className="flex items-center bg-slate-100 border p-1 rounded-lg gap-1.5">
            {(["blue", "emerald", "violet", "rose", "amber", "slate"] as const).map((color) => {
              const dots = {
                blue: "bg-blue-600",
                emerald: "bg-emerald-600",
                violet: "bg-violet-600",
                rose: "bg-rose-600",
                amber: "bg-amber-500",
                slate: "bg-slate-700",
              };
              return (
                <button
                  key={color}
                  onClick={() => setThemeColor(color)}
                  className={`w-5 h-5 rounded-full ${dots[color]} border-2 transition-all cursor-pointer ${
                    themeColor === color ? "border-slate-900 scale-110 shadow" : "border-white hover:scale-105"
                  }`}
                  title={`Unify all cards with ${color} scheme`}
                ></button>
              );
            })}
          </div>

          {/* Template design selector */}
          <div className="flex items-center bg-slate-100 border border-slate-200 p-1 rounded-lg gap-1 mr-1">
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

          {/* Download & Print Action Triggers */}
          <button
            onClick={downloadBatchAsPDF}
            disabled={isCompilingPDF || isCompilingJPG}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-950 text-white rounded-lg text-xs font-bold cursor-pointer transition-all disabled:opacity-50"
            title="Download all active batch cards together as a single compiled multi-page PDF"
          >
            {isCompilingPDF ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{isCompilingPDF ? "Compiling PDF..." : "Download Batch PDF"}</span>
          </button>

          <button
            onClick={downloadBatchAsJPGs}
            disabled={isCompilingPDF || isCompilingJPG}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all disabled:opacity-50"
            title="Download all active batch cards sequentially as separate JPG images"
          >
            {isCompilingJPG ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{isCompilingJPG ? "Downloading JPGs..." : "Download Batch JPGs"}</span>
          </button>

          <button
            onClick={handlePrint}
            disabled={isCompilingPDF || isCompilingJPG}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all shadow disabled:opacity-50"
            title="Open browser standard printer utility to print the full batch"
          >
            <Printer className="w-4 h-4" />
            <span>
              {enableBatching
                ? `Print Batch ${safeBatchIndex + 1} (${activeBatchStudents.length} Cards)`
                : `Print All ${students.length} Records`}
            </span>
          </button>
        </div>
      </div>

      {/* Batch Control Station (Always visible when there are cards to batch) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm no-print">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Queue Batching Engine</span>
              <span className="text-[9px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded font-mono">
                {students.length} Total Cards
              </span>
            </div>
            <p className="text-[10px] text-slate-500 max-w-sm sm:max-w-md leading-relaxed font-semibold">
              Split print layouts to manage spooler memory allocation. Prevents physical card printer buffer freeze or web tab reload.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          {/* Toggle Button */}
          <div className="flex items-center gap-2">
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={enableBatching}
                onChange={(e) => {
                  setEnableBatching(e.target.checked);
                  setCurrentBatchIndex(0);
                }}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-250 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              <span className="ml-2 text-[11px] font-bold text-slate-700">Limit Queue Size</span>
            </label>
          </div>

          {enableBatching && (
            <>
              <div className="h-5 w-px bg-slate-100 hidden sm:block"></div>

              {/* Batch Limit Setting */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Max Page:</span>
                <select
                  value={batchSize}
                  onChange={(e) => {
                    setBatchSize(Number(e.target.value));
                    setCurrentBatchIndex(0);
                  }}
                  className="bg-slate-50 border border-slate-200 px-2.5 py-1 rounded text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value={5}>5 Cards</option>
                  <option value={10}>10 Cards</option>
                  <option value={15}>15 Cards</option>
                  <option value={20}>20 Cards</option>
                  <option value={25}>25 Cards</option>
                </select>
              </div>

              <div className="h-5 w-px bg-slate-100 hidden sm:block"></div>

              {/* Batch Pager */}
              <div className="flex items-center gap-2.5">
                <button
                  disabled={safeBatchIndex === 0}
                  onClick={() => setCurrentBatchIndex((prev) => Math.max(0, prev - 1))}
                  className="p-1 px-1.5 bg-slate-50 border border-slate-200 text-slate-600 rounded hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-slate-50 transition-all cursor-pointer"
                  title="Previous Batch"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="text-[11px] font-bold text-slate-700 font-mono min-w-[70px] text-center">
                  Batch {safeBatchIndex + 1} of {batches.length}
                </div>

                <button
                  disabled={safeBatchIndex >= batches.length - 1}
                  onClick={() => setCurrentBatchIndex((prev) => Math.min(batches.length - 1, prev + 1))}
                  className="p-1 px-1.5 bg-slate-50 border border-slate-200 text-slate-600 rounded hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-slate-50 transition-all cursor-pointer"
                  title="Next Batch"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Helpful Quick Tip box (Hidden during print) */}
      <div className="p-4 bg-slate-50 border border-slate-200 text-[11px] leading-relaxed text-slate-700 rounded-lg flex gap-3 no-print items-start">
        <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h5 className="font-bold text-slate-800 uppercase tracking-wider">Bulk Print Instructions & Recommended Settings</h5>
          <p>
            When printing, please set the paper layout to <strong>Landscape</strong> if rendering Front & Back side-by-side, or <strong>Portrait</strong> for individual side layouts, and specify <strong>"No Margins" (Borderless)</strong> to align the CR-80 card dimensions beautifully. Turn on <strong>"Background Graphics"</strong> to retain the institutional gradients.
          </p>
        </div>
      </div>

      {/* Print Sandbox Wrapper - Stays perfectly styled during standard view and actual printing */}
      <div className="w-full bg-slate-50 rounded-xl border border-slate-200/80 p-8 shadow-inner relative overflow-hidden print:bg-transparent print:border-none print:p-0 print:shadow-none">
        
        {/* Floating banner warning for preview */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase font-mono bg-white px-2.5 py-1 rounded border border-slate-250 no-print">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500" />
          <span>
            {enableBatching
              ? `Sandbox - Batch ${safeBatchIndex + 1} of ${batches.length} (${activeBatchStudents.length} of ${students.length} Cards)`
              : `Interactive Bulk ID Composite Sandbox (${students.length} Selected)`}
          </span>
        </div>

        {/* Printable Grid System */}
        <div className="mt-6 md:mt-8 grid gap-x-6 gap-y-12 justify-center justify-items-center sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 print:block print:bg-white print:p-0 print:m-0">
          {activeBatchStudents.map((student, index) => {
            const isLast = index === activeBatchStudents.length - 1;
            if (cardSide === "both") {
              return (
                <React.Fragment key={`${student.id}-${student.usn}-${index}-both`}>
                  {/* Front card rendering */}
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
                  {/* Back card rendering */}
                  <div className={isLast ? "print-page-last" : "print-page-break"}>
                    <StudentCard
                      student={student}
                      principalSignature={principalSignature}
                      themeColor={themeColor}
                      templateStyle={templateStyle}
                      forcedSide="back"
                      onQRClick={onQRClick}
                    />
                  </div>
                </React.Fragment>
              );
            } else {
              return (
                <div key={`${student.id}-${student.usn}-${index}-${cardSide}`} className={isLast ? "print-page-last" : "print-page-break"}>
                  <StudentCard
                    student={student}
                    principalSignature={principalSignature}
                    themeColor={themeColor}
                    templateStyle={templateStyle}
                    forcedSide={cardSide}
                    onQRClick={onQRClick}
                  />
                </div>
              );
            }
          })}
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
                  {enableBatching ? `Confirm Batch ${safeBatchIndex + 1} Printing` : "Confirm Bulk Printing"}
                </h3>
                <p className="text-[11px] text-slate-500 leading-normal font-medium">
                  {enableBatching ? (
                    <>
                      You are about to render and send <strong className="text-slate-800 font-semibold">Batch {safeBatchIndex + 1} ({activeBatchStudents.length} cards)</strong> of this job to the physical printer. This helps optimize spooler speed. Proceed?
                    </>
                  ) : (
                    <>
                      You are about to start the print action for <strong className="text-slate-800 font-semibold">{students.length} record(s)</strong>. Proceeding will finalize the queue and increment the active card issuance counters.
                    </>
                  )}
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
                <span>{enableBatching ? `Print Batch ${safeBatchIndex + 1}` : "Proceed to Print"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
