import React, { useState } from "react";
import { motion } from "motion/react";
import { Terminal, ShieldAlert, Search, RefreshCw, AlertTriangle, FileText, Globe, Key } from "lucide-react";
import { CVEItem } from "../types";

export const ThreatIntelligence: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCve, setSelectedCve] = useState<CVEItem | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const cveRecords: CVEItem[] = [
    {
      cveId: "CVE-2021-44228",
      title: "Log4Shell (Apache Log4j)",
      severity: "CRITICAL",
      score: 10.0,
      description: "Apache Log4j2 JNDI features used in configuration, log messages, and parameters do not protect against attacker controlled LDAP and other JNDI related endpoints. An attacker who can control log messages or log message parameters can execute arbitrary code loaded from LDAP servers.",
      vector: "Network (AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H)",
      mitigation: "Upgrade Apache Log4j dependencies immediately to version 2.15.0 or 2.17.1. Remove the JndiLookup class from the classpath binary archive."
    },
    {
      cveId: "CVE-2017-0144",
      title: "EternalBlue (Microsoft SMBv1)",
      severity: "CRITICAL",
      score: 9.8,
      description: "An SMBv1 server vulnerability in Microsoft Windows Vista SP2, Windows 7, Windows 8.1, and Windows Server 2008/2012 allows remote attackers to execute arbitrary code via crafted packets, as exploited in WannaCry ransomware campaigns.",
      vector: "Network (AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H)",
      mitigation: "Apply Microsoft Security Bulletin MS17-010 patches. Disable SMBv1 legacy protocols entirely inside host registries."
    },
    {
      cveId: "CVE-2014-0160",
      title: "Heartbleed (OpenSSL TLS)",
      severity: "HIGH",
      score: 7.5,
      description: "The (1) TLS and (2) DTLS implementations in OpenSSL 1.0.1 before 1.0.1g do not properly handle Heartbeat Extension packets, which allows remote attackers to obtain sensitive information from process memory.",
      vector: "Network (AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N)",
      mitigation: "Upgrade OpenSSL packages to 1.0.1g or newer. Revoke and reissue compromise-susceptible SSL certificates."
    },
    {
      cveId: "CVE-2021-34527",
      title: "PrintNightmare (Windows Print Spooler)",
      severity: "HIGH",
      score: 8.8,
      description: "Microsoft Windows Print Spooler service fails to restrict access to performance-sensitive remote driver load protocols, allowing remote authenticated domain users to execute administrative level code.",
      vector: "Network (AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H)",
      mitigation: "Disable Windows Print Spooler service on domain controllers and hosts where printing is unrequested."
    },
    {
      cveId: "CVE-2022-22965",
      title: "Spring4Shell (Spring Framework)",
      severity: "CRITICAL",
      score: 9.8,
      description: "A Spring MVC or Spring WebFlux application running on JDK 9+ may be vulnerable to remote code execution (RCE) via parameter binding, enabling attackers to write malicious web shells on local file servers.",
      vector: "Network (AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H)",
      mitigation: "Upgrade Spring Framework dependencies to version 5.3.18 or higher."
    }
  ];

  // News campaigns feed
  const hotBriefs = [
    { source: "CISA Shield", title: "Active Exploitation of Edge Browser Memory corruptions", level: "Critical", date: "Today" },
    { source: "Mandiant Intel", title: "FIN7 APT Group deploying targeted ransomware on hospitality chains", level: "High", date: "Today" },
    { source: "BleepingComputer", title: "New Go-based botnet targeting open Redis ports on cloud hosts", level: "Medium", date: "Yesterday" }
  ];

  const filteredCves = cveRecords.filter(c => 
    c.cveId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectCve = async (cve: CVEItem) => {
    setSelectedCve(cve);
    setLoading(true);
    setAiSummary(null);

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cve",
          payload: {
            cveId: cve.cveId,
            title: cve.title,
            severity: cve.severity,
            description: cve.description,
            vector: cve.vector
          }
        })
      });

      const data = await response.json();
      setAiSummary(data.response);

      // Increment stats
      fetch("/api/stats/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", target: `CVE explanation: ${cve.cveId}`, status: cve.severity })
      }).catch(err => console.log(err));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Threat Intelligence Center</h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor emerging global exploits, search vetted CVE directories, and synthesise AI mitigations for active ransomware campaigns.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side Search and Feed */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Campaigns Feed */}
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Urgent CISA Flash briefings</h3>
            <div className="space-y-3">
              {hotBriefs.map((b, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white/[0.01] border border-white/5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase">{b.source}</span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      b.level === "Critical" ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400"
                    }`}>
                      {b.level}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-200 leading-snug">{b.title}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Search box & CVE list */}
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Common Vulnerability Explorer</h3>
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
              <input 
                type="text"
                placeholder="Query CVE ID or Software Keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 font-mono"
              />
            </div>

            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
              {filteredCves.map((c) => (
                <div
                  key={c.cveId}
                  onClick={() => handleSelectCve(c)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col gap-1 ${
                    selectedCve?.cveId === c.cveId 
                      ? "bg-cyan-500/5 border-cyan-400" 
                      : "bg-white/[0.01] border-white/5 hover:bg-white/[0.03] hover:border-white/10"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-mono font-bold text-cyan-400">{c.cveId}</span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      c.severity === "CRITICAL" ? "bg-red-500/15 text-red-400" : "bg-amber-500/15 text-amber-400"
                    }`}>
                      {c.severity} ({c.score})
                    </span>
                  </div>
                  <span className="text-xs font-bold text-white font-display truncate">{c.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side Detail/AI Triage */}
        <div className="lg:col-span-7">
          {selectedCve ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Card Meta details */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-mono text-cyan-400 font-bold">{selectedCve.cveId}</span>
                    <h2 className="text-xl font-bold text-white font-display mt-0.5">{selectedCve.title}</h2>
                  </div>
                  <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded ${
                    selectedCve.severity === "CRITICAL" ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400"
                  }`}>
                    {selectedCve.severity} ({selectedCve.score})
                  </span>
                </div>

                <div className="bg-black/30 border border-white/5 p-3 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block">Threat Vector</span>
                  <span className="text-xs font-mono text-slate-300 break-all">{selectedCve.vector}</span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block">Vulnerability Summary</span>
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedCve.description}</p>
                </div>

                <div className="space-y-1.5 border-t border-white/5 pt-4">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block">Standard Remediation Patch</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">{selectedCve.mitigation}</p>
                </div>
              </div>

              {/* AI Dissection Explanation */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
                <div className="border-b border-white/5 pb-3 mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Exploitation Deconstruction</h3>
                    <span className="text-[9px] text-slate-500 font-mono">ENGINE PROVIDER: GEMINI NEURAL INTERFACE</span>
                  </div>
                  <Terminal className="w-4 h-4 text-cyan-400" />
                </div>

                {loading ? (
                  <div className="p-8 flex flex-col items-center justify-center space-y-3">
                    <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin" />
                    <span className="text-xs text-slate-400 italic">Dissecting buffer exploits and system overrides...</span>
                  </div>
                ) : (
                  <div className="space-y-3.5 text-xs text-slate-300 leading-relaxed max-h-[300px] overflow-y-auto pr-1 font-sans">
                    {aiSummary ? (
                      aiSummary.split("\n").map((line, idx) => {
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
                      <p className="italic text-slate-500">Formulating static threat briefings...</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="h-full border border-dashed border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center text-center text-slate-500 min-h-[300px]">
              <Terminal className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-xs">No vulnerabilities selected.</p>
              <p className="text-[10px] mt-1 text-slate-600 font-mono">Select a CVE from the database list to launch neural analysis diagnostics.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
