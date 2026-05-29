import React, { useState, useEffect } from "react";
import { Student, VerificationResult } from "../types";
import { ShieldCheck, ShieldAlert, Wifi, QrCode, Search, UserCheck, Shield, BookOpen, Clock, Fingerprint, Camera, CameraOff } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";

interface VerificationPortalProps {
  // If usnParam is present, we are in direct public URL verification mode!
  usnParam?: string;
  onSearchVerify?: (usn: string) => Promise<VerificationResult>;
  gatewaySearchUsn?: string;
}

export const VerificationPortal: React.FC<VerificationPortalProps> = ({
  usnParam,
  onSearchVerify,
  gatewaySearchUsn
}) => {
  const [usn, setUsn] = useState(usnParam || gatewaySearchUsn || "");
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [scannedHistory, setScannedHistory] = useState<any[]>([]);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Auto trigger verification scan decoding stream when cameraActive is toggled
  useEffect(() => {
    let scannerInstance: Html5Qrcode | null = null;
    const scannerId = "pvc-camera-reader";

    if (cameraActive && !usnParam) {
      setCameraError(null);

      const startScanner = async () => {
        try {
          const container = document.getElementById(scannerId);
          if (!container) return;

          scannerInstance = new Html5Qrcode(scannerId);
          await scannerInstance.start(
            { facingMode: "environment" }, // Back camera by default for scanner operation
            {
              fps: 15,
              qrbox: (width, height) => {
                const size = Math.min(width, height) * 0.7;
                return { width: size, height: size };
              },
            },
            (decodedText) => {
              // Extract the USN from verification URLs or plain texts
              let detectedUsn = decodedText.trim();
              
              // First look for ID/USN label in multiline string format
              const labelMatch = decodedText.match(/(?:ID\/USN:|USN:)\s*([A-Za-z0-9\-]+)/i);
              if (labelMatch && labelMatch[1]) {
                detectedUsn = labelMatch[1].trim();
              } else if (decodedText.includes("/verify/")) {
                const parts = decodedText.split("/verify/");
                const rawEnd = parts[parts.length - 1].trim();
                // Extract only the first token/word (the USN) in case of complex content/whitespace
                const firstWord = rawEnd.split(/\s+/)[0];
                detectedUsn = firstWord.trim();
              } else if (decodedText.startsWith("http")) {
                try {
                  const urlObj = new URL(decodedText);
                  const pathParts = urlObj.pathname.split("/");
                  const lastPart = pathParts[pathParts.length - 1];
                  if (lastPart) detectedUsn = lastPart.trim();
                } catch (e) {
                  // ignore
                }
              }

              // Found! Apply, lookup student profile, turn off scanning
              setUsn(detectedUsn);
              handleLookup(detectedUsn);
              setCameraActive(false);

              // Sound confirmation alert (High-contrast A5 note chime feedback)
              try {
                const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(880, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.15);
              } catch (e) {
                // Audio blocking browser rules
              }
            },
            () => {
              // silent ignore scanning noise
            }
          );
        } catch (err: any) {
          console.error("Camera scanner setup error:", err);
          setCameraError(
            err?.message || "Failed to launch device camera. Please check browser camera permissions."
          );
          setCameraActive(false);
        }
      };

      const timer = setTimeout(startScanner, 180);
      return () => {
        clearTimeout(timer);
        if (scannerInstance && scannerInstance.isScanning) {
          scannerInstance.stop().catch((e) => console.error("Error stopping scanner instance on clean:", e));
        }
      };
    }

    return () => {
      if (scannerInstance && scannerInstance.isScanning) {
        scannerInstance.stop().catch((e) => console.error("Error stopping scanner instance:", e));
      }
    };
  }, [cameraActive, usnParam]);

  // Auto trigger verification lookup if we land via direct parameter (such as scanning with a real phone)
  useEffect(() => {
    if (usnParam) {
      handleLookup(usnParam);
    }
  }, [usnParam]);

  // Auto trigger verification lookup when active simulation matches from administrator panel click
  useEffect(() => {
    if (gatewaySearchUsn) {
      setUsn(gatewaySearchUsn);
      handleLookup(gatewaySearchUsn);
    }
  }, [gatewaySearchUsn]);

  const handleLookup = async (lookupUsn: string) => {
    if (!lookupUsn.trim() || !onSearchVerify) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await onSearchVerify(lookupUsn.trim());
      setResult(res);

      if (res.student) {
        // Add log history for the security scanning log panel
        setScannedHistory(prev => [
          {
            usn: lookupUsn,
            fullName: res.student?.fullName,
            isValid: res.isValid,
            time: new Date().toLocaleTimeString()
          },
          ...prev.slice(0, 9) // Limit to last 10 scans
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLookup(usn);
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-5">
      
      {/* Simulation Header / Active Status Banner */}
      <div className="bg-slate-900 text-white rounded-xl shadow-md overflow-hidden border border-slate-800">
        <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-950 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-blue-500" />
            <span className="text-xs font-black tracking-widest uppercase font-mono">GSSSIETW ID Verification Gateway</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] bg-slate-805 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded border border-emerald-950">
            <Wifi className="w-3 h-3 animate-pulse" />
            <span>GATEWAY ONLINE</span>
          </div>
        </div>

        {/* Search Checkpoint Bar */}
        {!usnParam && (
          <div className="p-4 bg-slate-950 border-t border-slate-900 space-y-4">
            <form onSubmit={handleFormSubmit} className="flex gap-2">
              <div className="relative flex-grow">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={usn}
                  onChange={(e) => setUsn(e.target.value)}
                  placeholder="Simulate scan: Enter USN / ID (e.g., RVN26CS001)..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wide rounded-lg transition-all shadow cursor-pointer disabled:opacity-50"
              >
                Verify
              </button>
            </form>

            <div className="flex flex-col items-center justify-center pt-1 border-t border-slate-900/65">
              <button
                type="button"
                onClick={() => setCameraActive(prev => !prev)}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-xs font-extrabold uppercase tracking-widest transition-all cursor-pointer border mt-1 ${
                  cameraActive 
                    ? "bg-rose-950/40 text-rose-400 border-rose-800/80 hover:bg-rose-900/40" 
                    : "bg-blue-950/40 text-blue-400 border-blue-850/80 hover:bg-blue-900/40"
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="w-4 h-4 text-rose-400 animate-pulse" />
                    <span>Stop Camera Scanner</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4 text-blue-400" />
                    <span>Open Phone Camera Scanner</span>
                  </>
                )}
              </button>

              {cameraError && (
                <div className="mt-2.5 p-3 bg-rose-950/50 border border-rose-900 text-rose-200 text-xs rounded-lg w-full text-center font-semibold">
                  {cameraError}
                </div>
              )}
            </div>

            {/* Live Camera Scanner Container */}
            {cameraActive && (
              <div className="relative mt-2 rounded-xl overflow-hidden bg-black border border-slate-800 shadow-inner flex flex-col items-center">
                
                {/* Visual HUD Scanner guides overlay */}
                <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
                  <div className="relative w-48 h-48 border border-dashed border-emerald-500/70 rounded-lg">
                    {/* Glowing scanning target corners */}
                    <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-emerald-400"></div>
                    <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-emerald-400"></div>
                    <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-emerald-400"></div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-emerald-400"></div>
                    
                    {/* Pulsing scanning red laser indicator line */}
                    <div className="absolute inset-x-0 h-[2px] bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-bounce" style={{ top: "45%" }}></div>
                    
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[9px] font-mono uppercase tracking-widest text-emerald-400 font-black whitespace-nowrap bg-slate-950/90 px-2 py-1 rounded border border-emerald-950 shadow-md">
                      Align QR in frame
                    </span>
                  </div>
                </div>

                {/* The camera stream attaches here */}
                <div id="pvc-camera-reader" className="w-full min-h-[290px] bg-neutral-950 select-none pointer-events-none"></div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Loading bar */}
      {loading && (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-md">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">Consulting decentralized registrar ledger...</p>
        </div>
      )}

      {/* Verification Query Results card */}
      {!loading && result && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden transform animate-fade-in">
          
          {/* Validity Badge Banner Status */}
          {result.isValid ? (
            <div className="bg-emerald-500 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-full">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase tracking-tight leading-none">Access Granted</h4>
                  <p className="text-[10px] text-emerald-100 font-bold uppercase tracking-wider mt-1">Authentic ID Verified successfully</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 border border-white/30 rounded-full font-mono">ACTIVE ID</span>
            </div>
          ) : (
            <div className="bg-red-500 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-full">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase tracking-tight leading-none">Access Declined</h4>
                  <p className="text-[10px] text-red-100 font-bold uppercase tracking-wider mt-1">{result.message}</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 border border-white/30 rounded-full font-mono">RESTRICTED</span>
            </div>
          )}

          {/* Profile Details layout if exist */}
          {result.student && (
            <div className="p-6 space-y-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                {/* Photo profile */}
                <img
                  src={result.student.photoPath}
                  alt={result.student.fullName}
                  className="w-24 h-24 rounded-xl border-2 border-slate-200 shadow object-cover flex-shrink-0 bg-slate-50"
                  referrerPolicy="no-referrer"
                />

                <div className="text-center sm:text-left space-y-2 flex-grow">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 font-mono">Full Name</span>
                    <h3 className="text-xl font-extrabold text-slate-800 tracking-tight leading-none mt-0.5">{result.student.fullName}</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-1.5 max-w-sm">
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 font-mono">USN / ID Number</span>
                      <p className="font-mono text-sm font-black text-slate-700 mt-0.5">{result.student.usn}</p>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 font-mono">Role Status</span>
                      <p className="uppercase text-xs font-bold text-slate-800 mt-0.5">{result.student.role}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Advanced info layout cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="flex items-start gap-2 text-xs">
                  <BookOpen className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-400 uppercase text-[9px]">Department Group</span>
                    <p className="font-semibold text-slate-700 leading-snug">{result.student.department}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <Clock className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-400 uppercase text-[9px]">Check In Timestamp</span>
                    <p className="font-semibold text-slate-700 leading-snug">{new Date().toLocaleString()}</p>
                  </div>
                </div>

                {/* Supplementary Guard Metadata */}
                <div className="text-xs sm:col-span-2 grid grid-cols-2 gap-4 bg-slate-50 rounded-lg p-2.5 border border-slate-150/60 text-left">
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block font-mono">Blood Group</span>
                    <span className="font-extrabold text-slate-850">{result.student.bloodGroup || "O+"}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block font-mono">Relation & Parentage</span>
                    <span className="font-extrabold text-slate-850 block truncate max-w-[200px]">
                      {result.student.relationType || "S/O"} {result.student.guardianName || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block font-mono">Mobile Contact</span>
                    <span className="font-bold font-mono text-slate-850">{result.student.phone || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 block font-mono">Permanent Address</span>
                    <span className="font-semibold text-slate-750 line-clamp-2 block leading-tight">{result.student.address || "GSSSIETW Campus, Mysore"}</span>
                  </div>
                </div>
              </div>

              {/* Institution Seal watermark */}
              <div className="flex justify-center items-center py-2 bg-slate-50 rounded-lg">
                <span className="text-[9px] font-black tracking-widest text-slate-400 flex items-center gap-1 uppercase font-mono">
                  <Shield className="w-3.5 h-3.5" />
                  GSSSIETW Academic Database Certified
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* No query loaded banner */}
      {!loading && !result && (
        <div className="bg-white rounded-xl border border-slate-200 border-dashed p-10 text-center shadow-sm text-slate-400 flex flex-col items-center justify-center">
          <QrCode className="w-14 h-14 text-slate-300 animate-pulse mb-3" />
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-2">Ready for Card scanning query</p>
          <p className="text-[10px] text-slate-400 max-w-sm mt-1 leading-normal">
            Input the student's USN/ID credential in the sim checkpoint scanner above to fetch registry details and verify check-in access.
          </p>
        </div>
      )}

      {/* Checkpoint logs simulation sidebar history */}
      {!usnParam && scannedHistory.length > 0 && (
        <div className="bg-slate-50 border rounded-xl p-4 text-xs">
          <span className="font-bold uppercase tracking-wide text-slate-500 block mb-2.5">Gate Scan Logs (Current Session)</span>
          <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
            {scannedHistory.map((h, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs bg-white p-2 border border-slate-200/60 rounded">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${h.isValid ? "bg-emerald-500" : "bg-red-500"}`}></span>
                  <span className="font-bold font-mono text-slate-700">{h.usn}</span>
                  <span className="text-slate-500 font-medium truncate max-w-[150px]">{h.fullName}</span>
                </div>
                <span className="text-[10px] font-mono font-medium text-slate-400">{h.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
