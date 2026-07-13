import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, CheckCircle2, ChevronRight, HelpCircle, RefreshCw, Sparkles, Shield, AlertTriangle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const CyberHealthScore: React.FC = () => {
  const { updateUserScoreHistory, addHistoryRecord } = useAuth();
  
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [answers, setAnswers] = useState<number[]>(Array(15).fill(-1));
  const [loading, setLoading] = useState<boolean>(false);
  const [auditScore, setAuditScore] = useState<number | null>(null);
  const [aiReport, setAiReport] = useState<string | null>(null);

  const questions = [
    { id: 1, text: "Do you enforce Multi-Factor Authentication (MFA) on all critical emails and bank portals?", cat: "Identity" },
    { id: 2, text: "Do you reuse master passwords or passphrases across multiple personal or work platforms?", cat: "Access Control" },
    { id: 3, text: "Do you use a specialized local or cloud password manager (e.g., Bitwarden, 1Password)?", cat: "Access Control" },
    { id: 4, text: "Is your home Wi-Fi configured with WPA2-AES / WPA3 security protocols and custom admin keys?", cat: "Network" },
    { id: 5, text: "Do you regularly perform system patches and software updates on mobile and desktop OS nodes?", cat: "Devices" },
    { id: 6, text: "Do you maintain weekly off-network backups of highly crucial digital database assets?", cat: "Data Storage" },
    { id: 7, text: "Do you immediately click attachment buttons in emails with urgent high-priority subjects?", cat: "Phishing" },
    { id: 8, text: "Do you access unverified public Wi-Fi networks without using an encrypted VPN tunnel?", cat: "Network" },
    { id: 9, text: "Is device storage encryption (e.g. BitLocker, FileVault) active on your active laptops?", cat: "Devices" },
    { id: 10, text: "Do you lock your computer screen every single time you step away from your workstation?", cat: "Operations" },
    { id: 11, text: "Have you ever completed a structured cyber awareness training course on security models?", cat: "Education" },
    { id: 12, text: "Do you download cracked files, keygens, or torrent software payloads on work systems?", cat: "Devices" },
    { id: 13, text: "Do you verify the display address domains of incoming messages asking for credit/details?", cat: "Phishing" },
    { id: 14, text: "Do you leave remote sharing protocols (e.g. RDP, SSH) open to public listening ports?", cat: "Network" },
    { id: 15, text: "Would you know exactly how to isolate your network hardware if infected with ransomware?", cat: "Incident" }
  ];

  const handleSelectAnswer = (val: number) => {
    const updated = [...answers];
    updated[currentStep] = val;
    setAnswers(updated);
  };

  const handleNext = () => {
    if (currentStep < 14) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const calculateScore = async () => {
    setLoading(true);

    // Calculate score
    // 0 = No/Never, 1 = Sometimes, 2 = Yes/Always
    // Reversed scoring for Q2, Q7, Q8, Q12, Q14 (where 'Yes' is high risk)
    let totalPoints = 0;
    const reversedQuestions = [2, 7, 8, 12, 14];

    answers.forEach((ans, idx) => {
      const qNum = idx + 1;
      let scoreForQ = ans; // 0, 1, 2
      if (reversedQuestions.includes(qNum)) {
        scoreForQ = 2 - ans; // reverse score
      }
      totalPoints += scoreForQ;
    });

    // Max points is 30. Calculate score out of 100
    const finalScore = Math.round((totalPoints / 30) * 100);
    setAuditScore(finalScore);

    // Filter identified risks
    const risks: string[] = [];
    if (answers[0] < 2) risks.push("Lack of Hardware/TOTP Multi-Factor Authentication (MFA)");
    if (answers[1] > 0) risks.push("Reusing Credentials across Multiple Target Accounts");
    if (answers[2] < 2) risks.push("Absence of Dedicated Password Managers");
    if (answers[3] < 2) risks.push("Weak Home Wi-Fi Router Settings");
    if (answers[5] < 2) risks.push("Ineffective Backup & Storage Isolation Policies");
    if (answers[6] > 0) risks.push("Susceptible to Click-to-Verify Phishing Attachments");
    if (answers[7] > 0) risks.push("Unsecured Public Wi-Fi access (No active VPN tunnel)");

    if (risks.length === 0) risks.push("Minor configuration polishing needed.");

    // Submit payload to Gemini AI Coach
    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "health",
          payload: {
            score: finalScore,
            vulnerabilities: risks
          }
        })
      });

      const data = await response.json();
      setAiReport(data.response);

      // Save to user history state
      updateUserScoreHistory(finalScore);

      // Save to persistent user history
      addHistoryRecord({
        featureName: "Cyber Health Assessment",
        userInput: `Completed 15-question posture audit.`,
        aiResponse: data.response,
        result: `Cyber Health Score: ${finalScore}/100`,
        status: finalScore >= 80 ? "Safe" : finalScore >= 50 ? "Suspicious" : "Dangerous"
      }).catch(err => console.error("History logging failed:", err));

      // Log telemetry action
      fetch("/api/stats/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", target: "Cyber Posture Audit", status: `Score: ${finalScore}` })
      }).catch(err => console.log(err));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAnswers(Array(15).fill(-1));
    setAuditScore(null);
    setAiReport(null);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Cyber Posture Audit</h1>
        <p className="text-xs text-slate-400 mt-1">
          Complete our CIS-aligned 15-question diagnostic to benchmark your zero-trust safety and craft immediate mitigation playbooks.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {auditScore === null ? (
          <motion.div 
            key="audit-wizard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 md:p-8"
          >
            {/* Steps tracker progress */}
            <div className="flex justify-between items-center mb-6">
              <span className="text-[10px] font-mono text-slate-500">QUESTION {currentStep + 1} OF 15</span>
              <div className="flex gap-1">
                {questions.map((_, idx) => (
                  <div 
                    key={idx} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === currentStep 
                        ? "w-6 bg-cyan-400" 
                        : answers[idx] !== -1 
                          ? "w-2 bg-purple-500" 
                          : "w-2 bg-white/5"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Step question panel */}
            <div className="min-h-[160px] flex flex-col justify-center my-6">
              <span className="text-[10px] uppercase font-mono text-cyan-400 font-bold tracking-widest mb-2 block">
                Category: {questions[currentStep].cat}
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-white font-display leading-snug">
                {questions[currentStep].text}
              </h2>
            </div>

            {/* Answer select triggers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {[
                { val: 2, label: "Yes, absolutely", desc: "Consistently enforced" },
                { val: 1, label: "Sometimes / Partially", desc: "No strict compliance" },
                { val: 0, label: "No, never", desc: "Missing security barrier" }
              ].map((ansOpt) => {
                const isSelected = answers[currentStep] === ansOpt.val;
                return (
                  <button
                    key={ansOpt.val}
                    type="button"
                    onClick={() => handleSelectAnswer(ansOpt.val)}
                    className={`p-4 rounded-xl text-left border cursor-pointer select-none transition-all duration-200 ${
                      isSelected 
                        ? "bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.1)]" 
                        : "bg-black/20 border-white/5 text-slate-300 hover:border-white/20 hover:bg-black/40"
                    }`}
                  >
                    <div className="text-xs font-bold font-display">{ansOpt.label}</div>
                    <div className="text-[10px] text-slate-500 mt-1">{ansOpt.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* Wizard footer navigations */}
            <div className="flex justify-between items-center border-t border-white/5 pt-6">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStep === 0}
                className="px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-300 disabled:opacity-40 transition-all"
              >
                &larr; Previous
              </button>

              {currentStep === 14 ? (
                <button
                  type="button"
                  onClick={calculateScore}
                  disabled={answers.some((a) => a === -1)}
                  className="px-6 py-3 bg-cyan-500 text-black font-bold rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:bg-cyan-400 disabled:opacity-40 transition-all text-xs"
                >
                  Compile Posture Report
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={answers[currentStep] === -1}
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-[0_0_15px_rgba(139,92,246,0.2)] disabled:opacity-40 transition-all text-xs flex items-center gap-1"
                >
                  Next Step &rarr;
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="audit-report"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Diagnostic Score Circle */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 text-center flex flex-col items-center">
                <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-slate-500 mb-4">Post-Audit Score Card</span>
                
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="72" cy="72" r="62" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-900" />
                    <circle cx="72" cy="72" r="62" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="389" strokeDashoffset={389 - (389 * auditScore) / 100} className={`${
                      auditScore >= 80 ? "text-cyan-400" : auditScore >= 50 ? "text-amber-400" : "text-rose-500"
                    }`} />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-4xl font-extrabold font-mono text-white">{auditScore}</span>
                    <span className="text-[8px] uppercase font-bold text-slate-500 tracking-wider">CIS Index</span>
                  </div>
                </div>

                <div className={`mt-4 text-sm font-bold font-display uppercase tracking-wider ${
                  auditScore >= 80 ? "text-cyan-400" : auditScore >= 50 ? "text-amber-400" : "text-rose-400"
                }`}>
                  {auditScore >= 80 ? "🟢 Posture Optimized" : auditScore >= 50 ? "🟡 Vulnerable Node" : "🔴 Critical Exposure Alert"}
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg text-xs font-mono"
                >
                  Run Fresh Audit
                </button>
              </div>

              {/* Status categories ratings */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Category Benchmarks</h3>
                
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Identity Shielding</span>
                  <span className="text-white font-mono font-bold">Good</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Access Controls</span>
                  <span className="text-white font-mono font-bold">Good</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Network Protocols</span>
                  <span className="text-white font-mono font-bold">Intermediate</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Host Devices security</span>
                  <span className="text-white font-mono font-bold">Critical</span>
                </div>
              </div>
            </div>

            {/* AI report recommendations list */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
                <div className="border-b border-white/5 pb-4 mb-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-white font-display">Personalized Cyber Action Plan</h3>
                    <span className="text-[10px] text-slate-500 font-mono">COACHING PROVIDER: GEMINI AI SEC-ADVISOR</span>
                  </div>
                  <Sparkles className="w-5 h-5 text-cyan-400 shrink-0" />
                </div>

                {loading ? (
                  <div className="flex flex-col items-center justify-center p-12 space-y-4">
                    <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
                    <p className="text-xs text-slate-400 italic font-mono">Synthesizing zero-trust remediation playbooks...</p>
                  </div>
                ) : (
                  <div className="space-y-4 text-xs text-slate-300 leading-relaxed max-h-[460px] overflow-y-auto pr-2">
                    {aiReport ? (
                      aiReport.split("\n").map((line, idx) => {
                        if (line.startsWith("### ")) {
                          return <h4 key={idx} className="text-sm font-bold text-white mt-4 font-display">{line.replace("### ", "")}</h4>;
                        }
                        if (line.startsWith("## ")) {
                          return <h3 key={idx} className="text-base font-bold text-cyan-400 mt-4 font-display">{line.replace("## ", "")}</h3>;
                        }
                        if (line.startsWith("* ") || line.startsWith("- ")) {
                          return <li key={idx} className="ml-4 list-disc my-1 text-slate-300">{line.substring(2)}</li>;
                        }
                        if (line.trim() === "") return <div key={idx} className="h-1" />;
                        return <p key={idx}>{line}</p>;
                      })
                    ) : (
                      <p className="italic text-slate-500">No report generated.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
