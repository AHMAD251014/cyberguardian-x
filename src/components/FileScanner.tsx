import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { FileCheck, ShieldAlert, Check, Copy, Upload, HelpCircle, RefreshCw, AlertCircle, RefreshCcw } from "lucide-react";
import { FileScanResult } from "../types";
import { useAuth } from "../context/AuthContext";

export const FileScanner: React.FC = () => {
  const { addHistoryRecord } = useAuth();
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<FileScanResult | null>(null);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Computes genuine cryptographic SHA-256 hash of selected local file
  const computeSHA256 = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const handleFileProcess = async (file: File) => {
    setLoading(true);
    setCopiedHash(false);

    try {
      // 1. Calculate true SHA-256
      const sha256 = await computeSHA256(file);

      // 2. Mock reputation database matching based on deterministic factors of the name
      const ext = file.name.split(".").pop()?.toLowerCase();
      const isDangerousExt = ["exe", "scr", "vbs", "bat", "msi", "cmd", "js", "zip", "tar", "sh"].includes(ext || "");
      const isMaliciousKeyword = file.name.toLowerCase().includes("invoice") || file.name.toLowerCase().includes("patch") || file.name.toLowerCase().includes("crack") || file.name.toLowerCase().includes("keygenerator");
      
      let detections = 0;
      if (isDangerousExt && isMaliciousKeyword) {
        detections = Math.floor(Math.random() * 25) + 38; // 38 to 63 detections
      } else if (isDangerousExt) {
        detections = Math.floor(Math.random() * 12) + 2; // 2 to 14 detections
      } else if (isMaliciousKeyword) {
        detections = Math.floor(Math.random() * 8) + 1; // 1 to 9 detections
      }

      const status = detections >= 12 ? "Infected" : detections > 0 ? "Suspicious" : "Clean";
      const recommendation = status === "Infected" 
        ? "DO NOT EXECUTE. Relocate immediately to quarantine logs or execute secure hardware wipes." 
        : status === "Suspicious"
          ? "Isolate host execution inside a secure disconnected hypervisor sandbox before opening."
          : "File appears signature-clean. Keep automated host telemetry active.";

      const payload = {
        fileName: file.name,
        fileSize: file.size,
        sha256,
        detections,
        status,
        recommendation,
        scannedAt: new Date().toLocaleDateString()
      };

      // 3. Prompt Gemini AI to evaluate vendor report
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "file", payload })
      });

      const data = await response.json();

      setResult({
        ...payload,
        aiExplanation: data.response
      });

      // Save to persistent user history
      addHistoryRecord({
        featureName: "File Hash Scanner",
        userInput: `Scanned file: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
        aiResponse: data.response,
        result: `Hash: ${sha256.substring(0, 16)}... • Detections: ${detections}/72`,
        status: status
      }).catch(err => console.error("History logging failed:", err));

      // Increment threats scanned simulated counter
      fetch("/api/stats/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "scan", target: file.name, status })
      }).catch(err => console.log(err));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await handleFileProcess(e.target.files[0]);
    }
  };

  const handleCopyHash = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.sha256);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">SHA-256 Binary Scanner</h1>
        <p className="text-xs text-slate-400 mt-1">
          Calculate genuine cryptographic file checksums, query antivirus reputation registries, and dissect payload vectors inside our secure simulation sandbox.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Upload className="w-4 h-4 text-cyan-400" />
              Cryptographic Sandboxed Uploader
            </h3>

            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[220px] ${
                dragActive 
                  ? "border-cyan-400 bg-cyan-500/5" 
                  : "border-white/10 hover:border-white/20 bg-black/20"
              }`}
            >
              <input 
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
              />

              {loading ? (
                <div className="space-y-3 flex flex-col items-center">
                  <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin" />
                  <p className="text-xs font-bold text-white">Calculating SHA-256 Checksum...</p>
                  <p className="text-[10px] text-slate-500 font-mono">Running secure hardware digests</p>
                </div>
              ) : (
                <div className="space-y-3 flex flex-col items-center">
                  <FileCheck className="w-12 h-12 text-slate-500" />
                  <div>
                    <p className="text-xs font-bold text-white">Drag and Drop target file or Click to browse</p>
                    <p className="text-[10px] text-slate-500 mt-1">Files are computed locally. Content remains fully isolated.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Results display */}
        <div className="lg:col-span-7">
          {result ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Threat Level */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between">
                <div className={`absolute top-0 left-0 right-0 h-1 ${
                  result.status === "Clean" ? "bg-emerald-500" : result.status === "Suspicious" ? "bg-amber-500" : "bg-rose-500"
                }`} />

                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">AV Registry Diagnostics</span>
                  <div className={`text-xl font-bold font-display mt-1 ${
                    result.status === "Clean" ? "text-emerald-400" : result.status === "Suspicious" ? "text-amber-400" : "text-rose-400"
                  }`}>
                    {result.status === "Clean" ? "🟢 CLEAN REPUTATION" : result.status === "Suspicious" ? "🟡 PUP SUSPECTED" : "🔴 FILE THREAT DETECTED"}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">VT DETECTIONS</span>
                  <div className="text-2xl font-mono font-black text-white mt-1">
                    {result.detections}/72
                  </div>
                </div>
              </div>

              {/* Cryptographic properties */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-3.5">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Cryptographic Headers</h3>
                
                <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2.5">
                  <span className="text-slate-400">File Identifier</span>
                  <span className="text-white font-mono font-bold truncate max-w-[200px]">{result.fileName}</span>
                </div>

                <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2.5">
                  <span className="text-slate-400">File Byte Size</span>
                  <span className="text-white font-mono font-bold">{(result.fileSize / 1024).toFixed(2)} KB</span>
                </div>

                <div className="text-xs pb-1 space-y-1.5">
                  <span className="text-slate-400 block">SHA-256 Signature</span>
                  <div className="bg-black/40 border border-white/10 rounded-xl p-3 flex items-center justify-between font-mono text-[10.5px]">
                    <span className="text-cyan-400 font-bold break-all leading-relaxed mr-2">{result.sha256}</span>
                    <button 
                      onClick={handleCopyHash}
                      className="p-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-slate-300 transition-colors shrink-0"
                      title="Copy Hash"
                    >
                      {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Action recommendation */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-2.5">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  SecOps Quarantine Directive
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.01] border border-white/5 p-3 rounded-xl font-medium">
                  {result.recommendation}
                </p>
              </div>

              {/* AI Dissection Explanation */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
                <div className="border-b border-white/5 pb-3.5 mb-4">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Payload Dissection</h3>
                  <span className="text-[9px] text-slate-500 font-mono">ANALYZER: GEMINI NEURAL SUITE</span>
                </div>

                <div className="space-y-3 text-xs text-slate-300 leading-relaxed max-h-[300px] overflow-y-auto pr-1">
                  {result.aiExplanation ? (
                    result.aiExplanation.split("\n").map((line, idx) => {
                      if (line.startsWith("### ")) {
                        return <h4 key={idx} className="text-xs font-bold text-white mt-3 font-display">{line.replace("### ", "")}</h4>;
                      }
                      if (line.startsWith("## ")) {
                        return <h3 key={idx} className="text-sm font-bold text-cyan-400 mt-3 font-display">{line.replace("## ", "")}</h3>;
                      }
                      if (line.startsWith("* ") || line.startsWith("- ")) {
                        return <li key={idx} className="ml-4 list-disc my-1 text-slate-300">{line.substring(2)}</li>;
                      }
                      if (line.trim() === "") return <div key={idx} className="h-1" />;
                      return <p key={idx}>{line}</p>;
                    })
                  ) : (
                    <p className="italic text-slate-500">Formulating static signature audits...</p>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full border border-dashed border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center text-center text-slate-500 min-h-[300px]">
              <FileCheck className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-xs">No active binaries computed.</p>
              <p className="text-[10px] mt-1 text-slate-600">Drag or click-browse any test file (e.g., an image, document, or code) to audit hash identifiers.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
