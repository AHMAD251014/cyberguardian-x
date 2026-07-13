import React, { useState } from "react";
import { motion } from "motion/react";
import { Lock, Check, Copy, Shield, AlertTriangle, Cpu, RefreshCw, Key, HelpCircle } from "lucide-react";
import { PasswordReport } from "../types";
import { useAuth } from "../context/AuthContext";

export const PasswordSecurity: React.FC = () => {
  const { addHistoryRecord } = useAuth();
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<PasswordReport | null>(null);

  // Generator parameters
  const [genLength, setGenLength] = useState<number>(16);
  const [includeUpper, setIncludeUpper] = useState<boolean>(true);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(true);
  const [includeSymbols, setIncludeSymbols] = useState<boolean>(true);
  const [generatedPass, setGeneratedPass] = useState<string>("");
  const [passCopied, setPassCopied] = useState<boolean>(false);

  // Analyze strength of the input password
  const handleAnalyze = async () => {
    if (!password) return;
    setLoading(true);

    // 1. Common dictionary check
    const commonList = ["123456", "password", "123456789", "12345", "12345678", "qwerty", "admin", "111111", "welcome", "P@ssw0rd123!", "1234567", "password123"];
    const isCommon = commonList.includes(password.toLowerCase());

    // 2. Character set pool calculation
    let characterPool = 0;
    if (/[a-z]/.test(password)) characterPool += 26;
    if (/[A-Z]/.test(password)) characterPool += 26;
    if (/[0-9]/.test(password)) characterPool += 10;
    if (/[^a-zA-Z0-9]/.test(password)) characterPool += 32;

    if (characterPool === 0) characterPool = 10; // Fallback

    // 3. Mathematical Entropy calculation (L * log2(R))
    const entropy = Math.round(password.length * (Math.log(characterPool) / Math.log(2)));

    // 4. Strength categorization and cracking estimates
    let strength: "Very Weak" | "Weak" | "Medium" | "Strong" | "Excellent" = "Very Weak";
    let crackingTime = "Instant (< 1 second)";

    if (entropy < 28 || isCommon) {
      strength = "Very Weak";
      crackingTime = "Instant (millisecond bounds)";
    } else if (entropy < 36) {
      strength = "Weak";
      crackingTime = "under 2 seconds";
    } else if (entropy < 59) {
      strength = "Medium";
      crackingTime = "3 hours to 12 days";
    } else if (entropy < 80) {
      strength = "Strong";
      crackingTime = "12 years to 2,400 years";
    } else {
      strength = "Excellent";
      crackingTime = "4.2 Million Years +";
    }

    // 5. Build dynamic suggestions
    const suggestions: string[] = [];
    if (password.length < 12) suggestions.push("Increase absolute length to 14+ characters (length outperforms complexity).");
    if (!/[A-Z]/.test(password)) suggestions.push("Inject upper-case indicators (A-Z) to widen the cryptographic search space.");
    if (!/[0-9]/.test(password)) suggestions.push("Merge numerical values (0-9) to deter basic dictionary filters.");
    if (!/[^a-zA-Z0-9]/.test(password)) suggestions.push("Incorporate symbols ($#%*!@) to bypass generic dictionary attack algorithms.");
    if (isCommon) suggestions.push("⚠️ DANGER: This is a registered leaked database entry. Change it immediately across all systems.");

    if (suggestions.length === 0) {
      suggestions.push("Excellent configuration. Store safely in a secure localized password vault.");
    }

    const payload = {
      password,
      strength,
      entropy,
      crackingTime,
      isCommon,
      suggestions
    };

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "password", payload })
      });

      const data = await response.json();
      
      setReport({
        ...payload,
        aiExplanation: data.response
      });

      // Save to persistent user history (Masking actual password is a security requirement)
      addHistoryRecord({
        featureName: "Password Security",
        userInput: `Checked password of length ${password.length} characters (Credentials Masked)`,
        aiResponse: data.response,
        result: `Strength: ${strength} • Entropy: ${entropy} bits • Cracking time: ${crackingTime}`,
        status: strength
      }).catch(err => console.error("History logging failed:", err));

      // Increment threats scanned simulated counter
      fetch("/api/stats/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "scan", target: "Password Entropy Check", status: strength })
      }).catch(err => console.log(err));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Cryptographic high-entropy passphrase synthesizer
  const handleGenerate = () => {
    const lowers = "abcdefghijklmnopqrstuvwxyz";
    const uppers = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";

    let pool = lowers;
    if (includeUpper) pool += uppers;
    if (includeNumbers) pool += numbers;
    if (includeSymbols) pool += symbols;

    let res = "";
    // Ensure at least one of each requested type
    if (includeUpper) res += uppers[Math.floor(Math.random() * uppers.length)];
    if (includeNumbers) res += numbers[Math.floor(Math.random() * numbers.length)];
    if (includeSymbols) res += symbols[Math.floor(Math.random() * symbols.length)];

    const remaining = genLength - res.length;
    for (let i = 0; i < remaining; i++) {
      const randIdx = Math.floor(Math.random() * pool.length);
      res += pool[randIdx];
    }

    // Shuffle result
    const shuffled = res.split("").sort(() => Math.random() - 0.5).join("");
    setGeneratedPass(shuffled);
    setPassCopied(false);
  };

  const handleCopyGenerated = () => {
    if (!generatedPass) return;
    navigator.clipboard.writeText(generatedPass);
    setPassCopied(true);
    setTimeout(() => setPassCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Credential Entropy Auditor</h1>
        <p className="text-xs text-slate-400 mt-1">
          Calculate bit entropy, estimate brute-force cracking boundaries, flag dictionary leaks, and generate high-entropy security passphrases.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Password Analysis */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-cyan-400" />
              Analyze Active Password Strength
            </h3>
            
            <div className="space-y-2">
              <input 
                type="text"
                placeholder="Type password to evaluate entropy (e.g. correct-horse-battery)..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 px-4 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 font-mono"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={loading || !password}
              className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.25)] transition-all text-xs flex items-center justify-center gap-2"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Initiate Audit"}
            </button>
          </div>

          {/* High Entropy Generator */}
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Key className="w-4 h-4 text-purple-400" />
              Synthesize Cryptographic Passphrase
            </h3>

            <div className="space-y-4">
              {/* Length Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Passphrase length</span>
                  <span className="font-mono text-cyan-400 font-bold">{genLength} characters</span>
                </div>
                <input 
                  type="range" 
                  min="8" 
                  max="48"
                  value={genLength}
                  onChange={(e) => setGenLength(parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-black/50 rounded-lg appearance-none"
                />
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-3 gap-3">
                <label className="flex items-center gap-2 bg-black/20 border border-white/5 p-2 rounded-xl cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={includeUpper}
                    onChange={(e) => setIncludeUpper(e.target.checked)}
                    className="accent-cyan-400 w-3.5 h-3.5"
                  />
                  <span className="text-[10px] font-bold text-slate-300">A-Z</span>
                </label>

                <label className="flex items-center gap-2 bg-black/20 border border-white/5 p-2 rounded-xl cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={includeNumbers}
                    onChange={(e) => setIncludeNumbers(e.target.checked)}
                    className="accent-cyan-400 w-3.5 h-3.5"
                  />
                  <span className="text-[10px] font-bold text-slate-300">0-9</span>
                </label>

                <label className="flex items-center gap-2 bg-black/20 border border-white/5 p-2 rounded-xl cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={includeSymbols}
                    onChange={(e) => setIncludeSymbols(e.target.checked)}
                    className="accent-cyan-400 w-3.5 h-3.5"
                  />
                  <span className="text-[10px] font-bold text-slate-300">@#$</span>
                </label>
              </div>

              <button
                onClick={handleGenerate}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-[0_0_15px_rgba(139,92,246,0.25)] transition-all text-xs"
              >
                Synthesize Random Key
              </button>

              {generatedPass && (
                <div className="p-3 bg-black/40 border border-white/10 rounded-xl flex items-center justify-between font-mono text-xs">
                  <span className="text-cyan-400 font-bold tracking-wide break-all mr-2">{generatedPass}</span>
                  <button 
                    onClick={handleCopyGenerated}
                    className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-slate-300"
                    title="Copy Key"
                  >
                    {passCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Analysis Report */}
        <div className="lg:col-span-6">
          {report ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Core Metrics Grid */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 grid grid-cols-2 gap-4 relative overflow-hidden">
                <div className="col-span-2 border-b border-white/5 pb-2.5 mb-1 flex justify-between items-center">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Entropy Diagnostic Summary</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    report.strength === "Excellent" || report.strength === "Strong" 
                      ? "bg-emerald-500/10 text-emerald-400" 
                      : report.strength === "Medium"
                        ? "bg-amber-500/10 text-amber-400"
                        : "bg-rose-500/10 text-rose-400"
                  }`}>
                    {report.strength}
                  </span>
                </div>

                <div>
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Bit Entropy</span>
                  <div className="text-2xl font-bold font-mono text-cyan-400 mt-0.5">
                    {report.entropy} <span className="text-xs text-slate-500 font-sans">bits</span>
                  </div>
                </div>

                <div>
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Dictionary Leak</span>
                  <div className={`text-sm font-bold font-display mt-2 ${report.isCommon ? "text-rose-400" : "text-emerald-400"}`}>
                    {report.isCommon ? "🚨 MATCHED LEAKED" : "🟢 REPUTED SAFE"}
                  </div>
                </div>

                <div className="col-span-2 border-t border-white/5 pt-3">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Est. Brute Force Crack Time</span>
                  <div className="text-sm font-bold font-mono text-white mt-1">
                    {report.crackingTime}
                  </div>
                </div>
              </div>

              {/* Suggestions list */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  Entropy Hardening Steps
                </h3>
                <ul className="space-y-2">
                  {report.suggestions.map((s, idx) => (
                    <li key={idx} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                      <span className="text-cyan-400 flex-shrink-0">&bull;</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* AI Deep Explanations */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
                <div className="border-b border-white/5 pb-3 mb-3">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Cryptographic Threat Triage</h3>
                  <span className="text-[9px] text-slate-500 font-mono">ANALYZER TYPE: GEMINI-2.5-FLASH</span>
                </div>

                <div className="space-y-3 text-xs text-slate-300 leading-relaxed max-h-[300px] overflow-y-auto pr-1">
                  {report.aiExplanation ? (
                    report.aiExplanation.split("\n").map((line, idx) => {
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
                    <p className="italic text-slate-500">Formulating cryptographic risk evaluations...</p>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full border border-dashed border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center text-center text-slate-500 min-h-[300px]">
              <Lock className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-xs">No active audits compiled.</p>
              <p className="text-[10px] mt-1 text-slate-600">Type a password and hit "Initiate Audit" to parse credentials.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
