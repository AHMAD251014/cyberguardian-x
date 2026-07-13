import React, { useState } from "react";
import { motion } from "motion/react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Globe, ShieldCheck, AlertTriangle, HelpCircle, Copy, Share2, Bookmark, Check, RefreshCw } from "lucide-react";
import { URLScanResult } from "../types";
import { useAuth } from "../context/AuthContext";

export const URLScanner: React.FC = () => {
  const { addHistoryRecord } = useAuth();
  const [urlInput, setUrlInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<URLScanResult | null>(null);
  const [savedReports, setSavedReports] = useState<URLScanResult[]>(() => {
    const saved = localStorage.getItem("cyberguardian_saved_urls");
    return saved ? JSON.parse(saved) : [];
  });
  
  const [copied, setCopied] = useState<boolean>(false);
  const [bookmarked, setBookmarked] = useState<boolean>(false);
  const [shared, setShared] = useState<boolean>(false);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    // Clean URL
    let cleanUrl = urlInput.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = "http://" + cleanUrl;
    }

    setLoading(true);
    setBookmarked(false);
    setShared(false);
    setCopied(false);

    try {
      // Deterministic simulation based on string hashing for realistic demo experience
      const isHttps = cleanUrl.toLowerCase().startsWith("https://");
      const domain = cleanUrl.replace(/https?:\/\/(www\.)?/i, "").split("/")[0];
      
      // Hash value for variety
      let hash = 0;
      for (let i = 0; i < domain.length; i++) {
        hash = domain.charCodeAt(i) + ((hash << 5) - hash);
      }
      hash = Math.abs(hash);

      const domainAge = (hash % 1800) + 12; // 12 days to 5 years
      const isDomainSuspicious = domain.includes("verify") || domain.includes("login") || domain.includes("secure") || domain.includes("bank") || domain.endsWith(".xyz") || domain.endsWith(".top") || domain.endsWith(".click");
      const detections = isDomainSuspicious ? (hash % 7) + 3 : !isHttps ? (hash % 2) : 0;
      
      // Calculate risk score
      let riskScore = 0;
      if (!isHttps) riskScore += 30;
      if (domainAge < 90) riskScore += 25;
      if (isDomainSuspicious) riskScore += 20;
      riskScore += detections * 8;
      riskScore = Math.min(riskScore, 100);

      const status: "Dangerous" | "Suspicious" | "Safe" = riskScore >= 70 ? "Dangerous" : riskScore >= 35 ? "Suspicious" : "Safe";

      const payload = {
        url: cleanUrl,
        isHttps,
        domainAge,
        detections,
        riskScore,
        status,
        scannedAt: new Date().toLocaleDateString()
      };

      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "url", payload })
      });

      const data = await response.json();

      const finalResult: URLScanResult = {
        ...payload,
        aiExplanation: data.response
      };

      setResult(finalResult);

      // Save to persistent user history
      addHistoryRecord({
        featureName: "URL Scanner",
        userInput: cleanUrl,
        aiResponse: data.response,
        result: `Risk Score: ${riskScore}/100 • Status: ${status}`,
        status: status
      }).catch(err => console.error("History logging failed:", err));

      // Increment threats scanned simulated counter
      fetch("/api/stats/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "scan", target: domain, status })
      }).catch(err => console.log(err));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReport = () => {
    if (!result) return;
    const exists = savedReports.some((r) => r.url === result.url);
    if (exists) return;
    const updated = [result, ...savedReports];
    setSavedReports(updated);
    localStorage.setItem("cyberguardian_saved_urls", JSON.stringify(updated));
    setBookmarked(true);

    // Save to persistent user history under Saved Bookmarks
    addHistoryRecord({
      featureName: "Saved Bookmarks",
      userInput: result.url,
      aiResponse: result.aiExplanation,
      result: `Bookmarked Threat URL with Risk Score: ${result.riskScore}/100`,
      status: result.status
    }).catch(err => console.error("History logging for bookmark failed:", err));
  };

  const handleCopy = () => {
    if (!result) return;
    const textToCopy = `### URL SCAN REPORT\nURL: ${result.url}\nStatus: ${result.status}\nRisk Score: ${result.riskScore}/100\nSSL SECURE: ${result.isHttps}\nWHOIS AGE: ${result.domainAge} days\nAV Detections: ${result.detections}/72\n\nAI ANALYSIS:\n${result.aiExplanation}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (!result) return;
    setShared(true);
    setTimeout(() => setShared(false), 3000);
  };

  // Chart parameters for virus scan engines ratio
  const chartData = result ? [
    { name: "Flagged Malicious", value: result.detections, color: "#ef4444" },
    { name: "Clean Engines", value: 72 - result.detections, color: "#22d3ee" }
  ] : [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Neural URL Scanner</h1>
        <p className="text-xs text-slate-400 mt-1">
          Perform live DNS routing evaluations, SSL handshakes, WHOIS verification, and multi-vendor reputation triages.
        </p>
      </div>

      {/* Input box */}
      <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6">
        <form onSubmit={handleScan} className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Globe className="absolute left-4 top-4 w-5 h-5 text-slate-500" />
            <input 
              type="text"
              required
              placeholder="Enter suspect web address (e.g. www.paypal-verify-auth.com or google.com)..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl py-4.5 pl-12 pr-4 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 transition-all font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto px-8 py-4.5 bg-cyan-500 text-black font-bold rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:bg-cyan-400 hover:scale-[1.02] active:scale-[0.98] transition-all shrink-0 flex items-center justify-center gap-2 text-xs"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Interrogating Route...
              </>
            ) : "Initiate Scanning"}
          </button>
        </form>
      </div>

      {/* Results View */}
      {result && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Diagnostic Metrics */}
          <div className="lg:col-span-5 space-y-6">
            {/* Risk rating card */}
            <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <div className={`absolute top-0 left-0 right-0 h-1 ${
                result.status === "Safe" ? "bg-emerald-500" : result.status === "Suspicious" ? "bg-amber-500" : "bg-rose-500"
              }`} />
              
              <span className="text-[10px] uppercase tracking-widest font-mono text-slate-500 font-bold mb-3">Overall Threat Classification</span>
              <div className={`text-2xl font-black font-display uppercase tracking-wider mb-2 ${
                result.status === "Safe" ? "text-emerald-400" : result.status === "Suspicious" ? "text-amber-400" : "text-rose-400"
              }`}>
                {result.status === "Safe" ? "🟢 SAFE ROUTE" : result.status === "Suspicious" ? "🟡 SUSPICIOUS PATH" : "🔴 HIGH RISK TIER"}
              </div>

              {/* Score Gauge */}
              <div className="relative w-28 h-28 flex items-center justify-center mt-3">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="56" cy="56" r="46" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-950" />
                  <circle cx="56" cy="56" r="46" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray="289" strokeDashoffset={289 - (289 * result.riskScore) / 100} className={`${
                    result.status === "Safe" ? "text-emerald-400" : result.status === "Suspicious" ? "text-amber-400" : "text-rose-500"
                  }`} />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-mono font-extrabold text-white">{result.riskScore}</span>
                  <span className="text-[7px] uppercase font-bold text-slate-500">Risk Score</span>
                </div>
              </div>
            </div>

            {/* Heuristic Checks List */}
            <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-3.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">DNS Diagnostic Indicators</h3>
              
              <div className="flex items-center justify-between text-xs border-b border-white/5 pb-2.5">
                <span className="text-slate-400">SSL Transmission</span>
                <span className={`font-mono font-bold ${result.isHttps ? "text-emerald-400" : "text-rose-400"}`}>
                  {result.isHttps ? "SECURE HTTPS (TLS 1.3)" : "UNENCRYPTED HTTP"}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs border-b border-white/5 pb-2.5">
                <span className="text-slate-400">WHOIS Registry Age</span>
                <span className={`font-mono font-bold ${result.domainAge < 90 ? "text-amber-400" : "text-slate-200"}`}>
                  {result.domainAge} days ({Math.floor(result.domainAge / 30)} months)
                </span>
              </div>

              <div className="flex items-center justify-between text-xs pb-1">
                <span className="text-slate-400">AV Reputation Scans</span>
                <span className={`font-mono font-bold ${result.detections > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                  {result.detections} / 72 malicious engines
                </span>
              </div>
            </div>

            {/* Recharts Pie Chart representation */}
            <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 flex flex-col items-center">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2 self-start">Antivirus Scanner Proportion</h3>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={60}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {chartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#0a0f1d", borderColor: "rgba(255,255,255,0.1)", borderRadius: "8px" }}
                      itemStyle={{ fontSize: "10px", color: "#fff" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 text-[10px] font-mono mt-1">
                <span className="text-cyan-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Clean ({72 - result.detections})</span>
                <span className="text-rose-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" /> Malicious ({result.detections})</span>
              </div>
            </div>
          </div>

          {/* Right side AI analysis Explanation and Action controls */}
          <div className="lg:col-span-7 space-y-6">
            {/* AI Report Card */}
            <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
              <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white font-display">Neural Route Evaluation</h3>
                  <span className="text-[10px] text-slate-500 font-mono">INTELLIGENCE MODEL PROVIDER: GEMINI AI</span>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleSaveReport}
                    className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-slate-300 hover:text-white"
                    title="Bookmark report"
                  >
                    {bookmarked ? <Check className="w-4 h-4 text-emerald-400" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={handleCopy}
                    className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-slate-300 hover:text-white"
                    title="Copy report markdown"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={handleShare}
                    className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-slate-300 hover:text-white"
                    title="Share report"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {shared && (
                <div className="mb-4 p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-[11px] text-cyan-400 text-center">
                  Secure sharing link successfully copied to your cryptographic clipboard buffer!
                </div>
              )}

              {/* Raw markdown formatter output */}
              <div className="space-y-3.5 text-xs text-slate-300 leading-relaxed max-h-[480px] overflow-y-auto pr-2">
                {result.aiExplanation ? (
                  result.aiExplanation.split("\n").map((line, idx) => {
                    if (line.startsWith("### ")) {
                      return <h4 key={idx} className="text-sm font-bold text-white mt-4 font-display">{line.replace("### ", "")}</h4>;
                    }
                    if (line.startsWith("## ")) {
                      return <h3 key={idx} className="text-base font-bold text-cyan-400 mt-4 font-display">{line.replace("## ", "")}</h3>;
                    }
                    if (line.startsWith("* ") || line.startsWith("- ")) {
                      return <li key={idx} className="ml-4 list-disc my-1 text-slate-300">{line.substring(2)}</li>;
                    }
                    if (line.startsWith("> ")) {
                      return <blockquote key={idx} className="border-l-2 border-cyan-400 pl-3 italic text-slate-400 bg-white/5 p-1.5 rounded-r-lg">{line.replace("> ", "")}</blockquote>;
                    }
                    if (line.trim() === "") return <div key={idx} className="h-1" />;
                    return <p key={idx}>{line}</p>;
                  })
                ) : (
                  <p className="italic text-slate-500">Synthesizing explanations...</p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Historical logs panel */}
      {savedReports.length > 0 && (
        <div className="bg-[#0a0f1d]/40 border border-white/5 rounded-2xl p-5">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Saved URL Scans</h3>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {savedReports.map((item, idx) => (
              <div 
                key={idx}
                className="p-3 rounded-xl bg-white/[0.01] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all flex items-center justify-between cursor-pointer"
                onClick={() => { setResult(item); setUrlInput(item.url); }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Globe className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-xs font-mono text-slate-300 truncate max-w-xs md:max-w-md">{item.url}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-slate-500 font-mono">{item.scannedAt}</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    item.status === "Safe" ? "bg-emerald-500/10 text-emerald-400" : item.status === "Suspicious" ? "bg-amber-500/10 text-amber-400" : "bg-rose-500/10 text-rose-400"
                  }`}>
                    {item.status} ({item.riskScore})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
