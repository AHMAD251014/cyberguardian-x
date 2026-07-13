import React, { useState } from "react";
import { motion } from "motion/react";
import { FileText, ShieldAlert, Sparkles, RefreshCw, CheckCircle, Copy, FileDown, Eye, Plus, HelpCircle, Check } from "lucide-react";
import { IncidentReport } from "../types";
import { useAuth } from "../context/AuthContext";

export const IncidentResponse: React.FC = () => {
  const { addHistoryRecord } = useAuth();
  const [incidentType, setIncidentType] = useState<string>("Ransomware / Laptop Infected");
  const [impactLevel, setImpactLevel] = useState<"Low" | "Medium" | "High" | "Critical">("High");
  const [affectedAsset, setAffectedAsset] = useState<string>("Engineering host Srv-04");
  const [description, setDescription] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<IncidentReport | null>(null);

  const [copied, setCopied] = useState<boolean>(false);
  const [downloaded, setDownloaded] = useState<boolean>(false);

  // Containment checklists for on-page action items
  const [checklist, setChecklist] = useState([
    { id: 1, label: "Isolate host hardware (disconnect RJ45/Wi-Fi profiles immediately)", checked: false },
    { id: 2, label: "Terminate federated administrator OAuth session tokens", checked: false },
    { id: 3, label: "Perform deep memory backup snapshot of active storage partitions", checked: false },
    { id: 4, label: "Transmit alert flags to core Security Operations Center channel", checked: false }
  ]);

  const toggleCheck = (id: number) => {
    setChecklist(checklist.map(c => c.id === id ? { ...c, checked: !c.checked } : c));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);
    setCopied(false);
    setDownloaded(false);

    const payload = {
      incidentType,
      impactLevel,
      affectedAsset,
      description
    };

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "incident", payload })
      });

      const data = await response.json();

      setReport({
        id: "IR-" + Math.floor(Math.random() * 9000 + 1000),
        incidentType,
        impactLevel,
        affectedAsset,
        description,
        generatedAt: new Date().toLocaleString(),
        aiPlaybook: data.response
      });

      // Save to persistent user history
      addHistoryRecord({
        featureName: "Incident Report",
        userInput: `Incident Type: ${incidentType} • Affected Asset: ${affectedAsset} • Description: ${description}`,
        aiResponse: data.response,
        result: `Report Generated with Impact Level: ${impactLevel}`,
        status: impactLevel
      }).catch(err => console.error("History logging failed:", err));

      // Reset checkbox state
      setChecklist([
        { id: 1, label: "Isolate host hardware (disconnect RJ45/Wi-Fi profiles immediately)", checked: false },
        { id: 2, label: "Terminate federated administrator OAuth session tokens", checked: false },
        { id: 3, label: "Perform deep memory backup snapshot of active storage partitions", checked: false },
        { id: 4, label: "Transmit alert flags to core Security Operations Center channel", checked: false }
      ]);

      // Increment reports generated simulated tracker
      fetch("/api/stats/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", target: `Incident Report: ${incidentType}`, status: impactLevel })
      }).catch(err => console.log(err));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!report) return;
    const reportText = `### SANS INCIDENT RESPONSE PLAYBOOK\nReport ID: ${report.id}\nIncident: ${report.incidentType}\nImpact Severity: ${report.impactLevel}\nAsset affected: ${report.affectedAsset}\nDate Compiled: ${report.generatedAt}\n\nUSER DISCLOSURE:\n"${report.description}"\n\nPLAYBOOK PROTOCOLS:\n${report.aiPlaybook}`;
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!report) return;
    
    // Generate styled markdown file download
    const element = document.createElement("a");
    const reportText = `### SANS INCIDENT RESPONSE PLAYBOOK\nReport ID: ${report.id}\nIncident: ${report.incidentType}\nImpact Severity: ${report.impactLevel}\nAsset affected: ${report.affectedAsset}\nDate Compiled: ${report.generatedAt}\n\nUSER DISCLOSURE:\n"${report.description}"\n\nPLAYBOOK PROTOCOLS:\n${report.aiPlaybook}`;
    const file = new Blob([reportText], { type: "text/markdown" });
    element.href = URL.createObjectURL(file);
    element.download = `${report.id}_incident_response_playbook.md`;
    document.body.appendChild(element);
    element.click();
    
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Incident Response Hub</h1>
        <p className="text-xs text-slate-400 mt-1">
          Instantly synthesize SANS / NIST-compliant incident recovery reports, containment checklists, and eradication terminal playbooks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Intake Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <ShieldAlert className="w-4.5 h-4.5 text-cyan-400" />
              Active Incident Intake
            </h3>

            <form onSubmit={handleGenerate} className="space-y-4">
              {/* Category */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Select Threat Vector Category
                </label>
                <select
                  value={incidentType}
                  onChange={(e) => setIncidentType(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-3.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                >
                  <option value="Ransomware / Laptop Infected">🦠 Host Ransomware Infection (Files encrypted)</option>
                  <option value="Corporate Email account compromised">📧 Account Hijack / Phishing (Email taken over)</option>
                  <option value="Facebook/Social identity compromised">👤 Social Profiling Takeover (Facebook Compromise)</option>
                  <option value="Instagram Brand Hijack">📸 Brand Exposure Hijack (Instagram compromised)</option>
                  <option value="Corporate DB Server breach">🗄️ Database Server Exfiltration attempt</option>
                </select>
              </div>

              {/* Impact rating & host asset */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Impact level
                  </label>
                  <select
                    value={impactLevel}
                    onChange={(e) => setImpactLevel(e.target.value as any)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Target Host/Asset
                  </label>
                  <input
                    type="text"
                    required
                    value={affectedAsset}
                    onChange={(e) => setAffectedAsset(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Provide Incident details
                </label>
                <textarea
                  required
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe abnormal behaviors, suspect processes, warning notes, or ransomware screens popped..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 leading-relaxed font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !description.trim()}
                className="w-full py-4 bg-cyan-500 text-black font-bold rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.2)] transition-all text-xs flex justify-center items-center gap-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Synthesizing Compliance Playbook...
                  </>
                ) : "Synthesize SANS Playbook"}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Playbook & checklists */}
        <div className="lg:col-span-7">
          {report ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Containment checklist */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-3.5">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Active Containment checklist</h3>
                <div className="space-y-2.5">
                  {checklist.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => toggleCheck(item.id)}
                      className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer select-none transition-all ${
                        item.checked 
                          ? "bg-emerald-500/10 border-emerald-500/20 text-slate-300" 
                          : "bg-black/20 border-white/5 text-slate-400 hover:bg-black/30 hover:border-white/10"
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        checked={item.checked} 
                        readOnly
                        className="accent-cyan-400 w-4 h-4 shrink-0 pointer-events-none"
                      />
                      <span className={`text-xs ${item.checked ? "line-through opacity-60 text-slate-500" : ""}`}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Playbook Report View */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
                <div className="border-b border-white/5 pb-4 mb-4 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block">REPORT CODE: {report.id}</span>
                    <h3 className="text-sm font-bold text-white font-display">NIST SP 800-61 Playbook</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleCopy}
                      className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-slate-300 transition-colors"
                      title="Copy Markdown Playbook"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={handleDownload}
                      className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-slate-300 transition-colors"
                      title="Download Playbook"
                    >
                      {downloaded ? <Check className="w-4 h-4 text-emerald-400" /> : <FileDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {downloaded && (
                  <div className="mb-4 p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[11px] text-emerald-400 text-center font-bold">
                    Markdown file report successfully dispatched for storage download!
                  </div>
                )}

                {/* Markdown Parser renderer */}
                <div className="space-y-4 text-xs text-slate-300 leading-relaxed max-h-[360px] overflow-y-auto pr-1">
                  {report.aiPlaybook ? (
                    report.aiPlaybook.split("\n").map((line, idx) => {
                      if (line.startsWith("### ")) {
                        return <h4 key={idx} className="text-xs font-bold text-white mt-4 font-display">{line.replace("### ", "")}</h4>;
                      }
                      if (line.startsWith("## ")) {
                        return <h3 key={idx} className="text-sm font-bold text-cyan-400 mt-4 font-display">{line.replace("## ", "")}</h3>;
                      }
                      if (line.startsWith("* ") || line.startsWith("- ")) {
                        return <li key={idx} className="ml-4 list-disc my-1 text-slate-300">{line.substring(2)}</li>;
                      }
                      if (line.trim() === "") return <div key={idx} className="h-1" />;
                      return <p key={idx}>{line}</p>;
                    })
                  ) : (
                    <p className="italic text-slate-500">Compiling SANS guidelines...</p>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full border border-dashed border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center text-center text-slate-500 min-h-[300px]">
              <FileText className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-xs">No playbooks generated.</p>
              <p className="text-[10px] mt-1 text-slate-600">Select an active incident category, describe details and hit "Synthesize SANS Playbook".</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
