import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail, ShieldCheck, AlertTriangle, RefreshCw, Copy, Bookmark, Share2, Check } from "lucide-react";
import { EmailAnalysisResult } from "../types";
import { useAuth } from "../context/AuthContext";

export const EmailPhishing: React.FC = () => {
  const { addHistoryRecord } = useAuth();
  const [emailText, setEmailText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);
  
  const [copied, setCopied] = useState<boolean>(false);
  const [bookmarked, setBookmarked] = useState<boolean>(false);
  
  const [savedReports, setSavedReports] = useState<EmailAnalysisResult[]>(() => {
    const saved = localStorage.getItem("cyberguardian_saved_emails");
    return saved ? JSON.parse(saved) : [];
  });

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailText.trim()) return;

    setLoading(true);
    setCopied(false);
    setBookmarked(false);

    try {
      // Direct local regex heuristics for robust mock scanning
      const hasUrgency = /\b(urgently|act now|immediate|suspension|disabled|unauthorized|blocked|restricted|hours|deadline)\b/i.test(emailText);
      const hasFakeLinks = /\b(click here|login|verify|reset|confirm|update-account|http:\/\/|https:\/\/[^/]*\.(xyz|top|work|click))\b/i.test(emailText);
      const hasSocialEngineering = /\b(irs|bank|netflix|amazon|paypal|ceo|fund|transfer|inheritance|lottery|million|gift)\b/i.test(emailText);
      const hasGrammarTricks = /\b(dear customer|dearest|sir\/madam|kindly|reply to)\b/i.test(emailText) || emailText.includes("!!");
      const hasSuspiciousSender = /\b(admin@|security@.*[^.][^c][^o][^m]|support@.*[^g][^o][^v])\b/i.test(emailText);

      // Compute weighted risk score
      let score = 5;
      if (hasUrgency) score += 25;
      if (hasFakeLinks) score += 25;
      if (hasSocialEngineering) score += 20;
      if (hasGrammarTricks) score += 15;
      if (hasSuspiciousSender) score += 10;
      score = Math.min(score, 100);

      const status: "Highly Dangerous" | "Suspicious" | "Clean" = score >= 65 ? "Highly Dangerous" : score >= 30 ? "Suspicious" : "Clean";

      const payload = {
        emailText,
        riskScore: score,
        status,
        flags: {
          urgency: hasUrgency,
          fakeLinks: hasFakeLinks,
          grammarTricks: hasGrammarTricks,
          socialEngineering: hasSocialEngineering,
          suspiciousSender: hasSuspiciousSender
        },
        scannedAt: new Date().toLocaleDateString()
      };

      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "email", payload })
      });

      const data = await response.json();

      const finalResult: EmailAnalysisResult = {
        ...payload,
        aiExplanation: data.response
      };

      setResult(finalResult);

      // Save to persistent user history
      addHistoryRecord({
        featureName: "Email Analyzer",
        userInput: emailText.length > 150 ? emailText.substring(0, 150) + "..." : emailText,
        aiResponse: data.response,
        result: `Risk Score: ${score}/100 • Status: ${status}`,
        status: status
      }).catch(err => console.error("History logging failed:", err));

      // Save overall scans telemetry
      fetch("/api/stats/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", target: "Email Phish Screen", status })
      }).catch(err => console.log(err));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReport = () => {
    if (!result) return;
    const exists = savedReports.some((r) => r.emailText.substring(0, 30) === result.emailText.substring(0, 30));
    if (exists) return;
    const updated = [result, ...savedReports];
    setSavedReports(updated);
    localStorage.setItem("cyberguardian_saved_emails", JSON.stringify(updated));
    setBookmarked(true);
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `### PHISHING EVALUATION REPORT\nDanger Score: ${result.riskScore}/100\nCategory: ${result.status}\n\nAI REPORT SUMMARY:\n${result.aiExplanation}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Phishing Signal Decoder</h1>
        <p className="text-xs text-slate-400 mt-1">
          Dissect incoming emails, parse structural authority patterns, flag artificial timing constraints, and isolate suspicious anchor URLs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-cyan-400" />
              Paste Suspicious Email Context
            </h3>

            <form onSubmit={handleAnalyze} className="space-y-4">
              <textarea
                required
                rows={10}
                placeholder="Paste full raw email body text or headers here (e.g. 'URGENT: Your bank account has been blocked. Click here immediately to verify identity or face prosecution...')"
                value={emailText}
                onChange={(e) => setEmailText(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 leading-relaxed font-sans"
              />

              <button
                type="submit"
                disabled={loading || !emailText.trim()}
                className="w-full py-4.5 bg-cyan-500 text-black font-bold rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.2)] transition-all text-xs flex justify-center items-center gap-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Triaging Phishing Signals...
                  </>
                ) : "Decode Email"}
              </button>
            </form>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-7">
          {result ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Score rating details */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between">
                <div className={`absolute top-0 left-0 right-0 h-1 ${
                  result.status === "Clean" ? "bg-emerald-500" : result.status === "Suspicious" ? "bg-amber-500" : "bg-rose-500"
                }`} />

                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Computed Suspicion Tier</span>
                  <div className={`text-xl font-bold font-display mt-1 ${
                    result.status === "Clean" ? "text-emerald-400" : result.status === "Suspicious" ? "text-amber-400" : "text-rose-400"
                  }`}>
                    {result.status === "Clean" ? "🟢 CLEAN MAIL SIGN" : result.status === "Suspicious" ? "🟡 SUSPICIOUS PAYLOAD" : "🔴 HIGH RISK APPREHENDED"}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">DANGER RATE</span>
                  <div className="text-2xl font-mono font-black text-white mt-1">
                    {result.riskScore}/100
                  </div>
                </div>
              </div>

              {/* Indicator flags list */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Extracted Semantic Vulnerabilities</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                    result.flags.urgency ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : "bg-white/[0.01] border-white/5 text-slate-500"
                  }`}>
                    <span>Artificial Urgency Markers</span>
                    <span>{result.flags.urgency ? "⚠️ Match" : "Clean"}</span>
                  </div>

                  <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                    result.flags.fakeLinks ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : "bg-white/[0.01] border-white/5 text-slate-500"
                  }`}>
                    <span>Suspicious Hyperlink Patterns</span>
                    <span>{result.flags.fakeLinks ? "⚠️ Match" : "Clean"}</span>
                  </div>

                  <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                    result.flags.socialEngineering ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : "bg-white/[0.01] border-white/5 text-slate-500"
                  }`}>
                    <span>Social Eng. Authority Terms</span>
                    <span>{result.flags.socialEngineering ? "⚠️ Match" : "Clean"}</span>
                  </div>

                  <div className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                    result.flags.grammarTricks ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : "bg-white/[0.01] border-white/5 text-slate-500"
                  }`}>
                    <span>Orthographical/Formatting Flags</span>
                    <span>{result.flags.grammarTricks ? "⚠️ Match" : "Clean"}</span>
                  </div>
                </div>
              </div>

              {/* AI Report Explanation */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
                <div className="flex justify-between items-center border-b border-white/5 pb-3.5 mb-4">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Phishing Evaluation Analysis</h3>
                    <span className="text-[9px] text-slate-500 font-mono">MODEL CORE: GEMINI INTEL</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleSaveReport}
                      className="p-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-slate-300 hover:text-white"
                      title="Save Report"
                    >
                      {bookmarked ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Bookmark className="w-3.5 h-3.5" />}
                    </button>
                    <button 
                      onClick={handleCopy}
                      className="p-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-slate-300 hover:text-white"
                      title="Copy Markdown"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs text-slate-300 leading-relaxed max-h-[300px] overflow-y-auto pr-1">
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
                    <p className="italic text-slate-500">Deconstructing communication strategies...</p>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full border border-dashed border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center text-center text-slate-500 min-h-[300px]">
              <Mail className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-xs">No active email evaluations compiled.</p>
              <p className="text-[10px] mt-1 text-slate-600">Paste an email text block and hit "Decode Email" to analyze linguistic threats.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
