import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Award, CheckCircle, HelpCircle, GraduationCap, Play, RefreshCw, Star, Sparkles, BookMarked } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { LearningLesson } from "../types";

export const SecurityLearning: React.FC = () => {
  const { user, addCompletedLesson, addBadge, addHistoryRecord } = useAuth();
  
  const [selectedLesson, setSelectedLesson] = useState<LearningLesson | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizCorrect, setQuizCorrect] = useState<boolean | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState<boolean>(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);

  const lessons: LearningLesson[] = [
    {
      id: "net-1",
      category: "Network Security",
      level: "Beginner",
      title: "Securing Small Office Home Office (SOHO) Wi-Fi Routers",
      summary: "Most residential Wi-Fi networks remain vulnerable to basic password audits and brute-force due to leaving legacy configurations active. WPA3 adds powerful SAH authentication keys, while disabling remote WAN controls deters internet-wide crawler probes.",
      examples: [
        "Case Study: Hackers exploited a SOHO router with a default admin/admin credential to recruit the host into a 1.2 Tbps DDoS botnet.",
        "Best Practice: Terminate WPS (Wi-Fi Protected Setup) and isolate smart home IoT appliances into dedicated VLAN guest networks."
      ],
      question: "Which Wi-Fi encryption standard introduces the Simultaneous Authentication of Equals (SAE) handshake to defend against offline dictionary attacks?",
      options: ["WEP", "WPA2-PSK (AES)", "WPA3", "WPA-Enterprise"],
      correctAnswer: "WPA3",
      explanation: "WPA3 replaces the WPA2 4-way Pre-Shared Key handshake with SAE (Simultaneous Authentication of Equals). SAE protects against offline dictionary attacks by generating secure ephemeral keys for each session, even if the master passcode is weak."
    },
    {
      id: "web-1",
      category: "Web Security",
      level: "Intermediate",
      title: "Defending Against SQL Injection (SQLi) Exploitations",
      summary: "SQL Injection occurs when untrusted user input is directly concatenated into database query templates without proper escaping or binding. This allows attackers to bypass login shields, extract schema databases, or wipe table structures.",
      examples: [
        "Example: Query concatenation: SELECT * FROM users WHERE user_id = ' + input + ';",
        "Secure Code Pattern: Use parameterized Prepared Statements: SELECT * FROM users WHERE user_id = ?;"
      ],
      question: "What is the primary architectural mitigation against SQL Injection vulnerabilities in backend database integrations?",
      options: [
        "Enforcing client-side JavaScript input length constraints",
        "Using Parameterized Queries / Prepared Statements with bound inputs",
        "Migrating all tables into NoSQL MongoDB databases",
        "Enabling HTTPS TLS 1.3 certificates on port 443"
      ],
      correctAnswer: "Using Parameterized Queries / Prepared Statements with bound inputs",
      explanation: "Prepared statements ensure that the SQL database driver treats input parameters as raw data literals, completely neutralizing any active SQL syntax payloads injected by the attacker."
    },
    {
      id: "cloud-1",
      category: "Cloud Security",
      level: "Advanced",
      title: "Configuring Least Privilege IAM Roles",
      summary: "Identity & Access Management (IAM) is the primary firewall layer in cloud engineering. Granting wide administrative roles to servers or user accounts leads to rapid cluster takeover if single API tokens leak on public forums.",
      examples: [
        "Exploit Vector: An EC2 instance had AmazonS3FullAccess permission. Attackers hijacked the web server, queried instance metadata, and leaked enterprise client S3 buckets.",
        "Principle of Least Privilege (PoLP): Craft narrow JSON IAM policies specifying exactly which bucket actions are allowed, and bind them to short-lived session roles."
      ],
      question: "Which IAM rule best complies with the Principle of Least Privilege for an app that only reads a specific AWS S3 bucket?",
      options: [
        "Attach AdministratorAccess policy to the application's root cloud user",
        "Attach s3:* actions with Resource: '*' to the backend server IAM role",
        "Attach s3:GetObject action bound exclusively to the target bucket ARN",
        "Deploy a network firewall that blocks outbound web traffic to S3"
      ],
      correctAnswer: "Attach s3:GetObject action bound exclusively to the target bucket ARN",
      explanation: "This policy limits the action strictly to reading (GetObject) and restricts the scope exclusively to the specific bucket ARN, preventing horizontal privilege escalations if credentials are compromised."
    }
  ];

  const handleSelectLesson = (lesson: LearningLesson) => {
    setSelectedLesson(lesson);
    setSelectedAnswer(null);
    setQuizSubmitted(false);
    setQuizCorrect(null);
    setAiExplanation(null);
  };

  const handleSubmitQuiz = async () => {
    if (!selectedLesson || !selectedAnswer) return;
    
    const correct = selectedAnswer === selectedLesson.correctAnswer;
    setQuizCorrect(correct);
    setQuizSubmitted(true);
    setLoadingExplanation(true);

    if (correct) {
      addCompletedLesson(selectedLesson.id);
      // Give a badge if completed first lesson
      addBadge("Apprentice Guard");
    }

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "learning",
          payload: {
            level: selectedLesson.level,
            lessonName: selectedLesson.title,
            summary: selectedLesson.summary,
            question: selectedLesson.question,
            correctAnswer: selectedLesson.correctAnswer
          }
        })
      });

      const data = await response.json();
      setAiExplanation(data.response);

      // Save to persistent user history
      addHistoryRecord({
        featureName: "Learning Lessons",
        userInput: `Completed Quiz Lesson: ${selectedLesson.title} • Level: ${selectedLesson.level}`,
        aiResponse: data.response,
        result: correct ? "Quiz Passed (100%)" : "Quiz Failed (Incorrect Answer)",
        status: correct ? "Safe" : "Suspicious"
      }).catch(err => console.error("History logging failed:", err));

    } catch (err) {
      console.error(err);
    } finally {
      setLoadingExplanation(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white font-display">Cyber Academy</h1>
        <p className="text-xs text-slate-400 mt-1">
          Master the mechanics of perimeter defense, secure coding patterns, OSINT, and incident triages through interactive lessons and AI coaching.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Lesson Cards list */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <GraduationCap className="w-4.5 h-4.5 text-cyan-400" />
              Interactive Syllabus Roadmap
            </h3>

            <div className="space-y-3">
              {lessons.map((l) => {
                const isCompleted = user?.completedLessons?.includes(l.id);
                return (
                  <div
                    key={l.id}
                    onClick={() => handleSelectLesson(l)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col gap-1.5 text-left ${
                      selectedLesson?.id === l.id 
                        ? "bg-cyan-500/5 border-cyan-400" 
                        : "bg-white/[0.01] border-white/5 hover:bg-white/[0.03] hover:border-white/10"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        l.level === "Beginner" 
                          ? "bg-emerald-500/10 text-emerald-400" 
                          : l.level === "Intermediate"
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-rose-500/10 text-rose-400"
                      }`}>
                        {l.level}
                      </span>
                      {isCompleted && (
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <span className="text-xs font-bold text-white leading-snug font-display">{l.title}</span>
                    <span className="text-[9px] font-mono text-slate-500">{l.category}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Academic Stats */}
          <div className="bg-[#0a0f1d]/40 border border-white/5 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Academic Achievements</h3>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Total Completed Modules</span>
                <span className="text-cyan-400 font-mono font-bold">{user?.completedLessons?.length || 0}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Certificates Awarded</span>
                <span className="text-purple-400 font-mono font-bold">
                  {(user?.completedLessons?.length || 0) >= 3 ? "1 (SecOps Sentinel)" : "0 / 1"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Active Lesson and Quiz Game */}
        <div className="lg:col-span-8">
          {selectedLesson ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Lesson Summary & examples */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-white/5 pb-3.5">
                  <div>
                    <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block">Level: {selectedLesson.level} &bull; {selectedLesson.category}</span>
                    <h2 className="text-lg font-bold text-white font-display mt-0.5">{selectedLesson.title}</h2>
                  </div>
                  <BookMarked className="w-5 h-5 text-purple-400 shrink-0" />
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block">Executive Summary</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{selectedLesson.summary}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-white/5">
                  <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block">Real-World Sandbox & Case Studies</span>
                  <div className="space-y-2">
                    {selectedLesson.examples.map((ex, i) => (
                      <div key={i} className="p-3 rounded-xl bg-black/30 border border-white/5 text-xs text-slate-300 leading-relaxed">
                        {ex}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quiz Module */}
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-cyan-400" />
                  Knowledge Evaluation Quiz
                </h3>

                <p className="text-xs font-bold text-slate-200 leading-snug mb-3">
                  {selectedLesson.question}
                </p>

                <div className="space-y-2.5">
                  {selectedLesson.options.map((opt, idx) => {
                    const isSelected = selectedAnswer === opt;
                    return (
                      <button
                        key={idx}
                        disabled={quizSubmitted}
                        onClick={() => setSelectedAnswer(opt)}
                        className={`w-full p-3.5 rounded-xl text-left border text-xs cursor-pointer select-none transition-all duration-150 flex items-center justify-between ${
                          isSelected 
                            ? "bg-purple-500/10 border-purple-500 text-purple-400 shadow-md" 
                            : "bg-black/20 border-white/5 text-slate-300 hover:bg-black/40 hover:border-white/15"
                        } disabled:opacity-75`}
                      >
                        <span>{opt}</span>
                        {isSelected && <span className="w-2 h-2 rounded-full bg-purple-400" />}
                      </button>
                    );
                  })}
                </div>

                {!quizSubmitted ? (
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={!selectedAnswer}
                    className="w-full py-3.5 bg-cyan-500 text-black font-bold rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.2)] hover:bg-cyan-400 text-xs transition-all disabled:opacity-40"
                  >
                    Submit Verification Check
                  </button>
                ) : (
                  <div className={`p-4 rounded-xl border flex flex-col gap-2 ${
                    quizCorrect 
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                      : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                  }`}>
                    <div className="text-xs font-bold font-display uppercase tracking-wider flex items-center gap-2">
                      {quizCorrect ? "✅ Correct answer verified!" : "❌ Verification mismatch!"}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedLesson.explanation}
                    </p>
                  </div>
                )}
              </div>

              {/* AI learning explanations details */}
              {quizSubmitted && (
                <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
                  <div className="border-b border-white/5 pb-3 mb-3 flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Supplemental Lecture notes</h3>
                      <span className="text-[9px] text-slate-500 font-mono">EDUCATOR CORE: GEMINI INTERACTIVE</span>
                    </div>
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                  </div>

                  {loadingExplanation ? (
                    <div className="p-8 flex flex-col items-center justify-center space-y-3">
                      <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin" />
                      <span className="text-xs text-slate-400 italic">Formulating supplementary training logs...</span>
                    </div>
                  ) : (
                    <div className="space-y-3 text-xs text-slate-300 leading-relaxed max-h-[300px] overflow-y-auto pr-1">
                      {aiExplanation ? (
                        aiExplanation.split("\n").map((line, idx) => {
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
                        <p className="italic text-slate-500">Retrieving supplemental modules...</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <div className="h-full border border-dashed border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center text-center text-slate-500 min-h-[300px]">
              <BookOpen className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-xs">No active syllabus modules open.</p>
              <p className="text-[10px] mt-1 text-slate-600">Select any lesson from the interactive curriculum roadmap list to launch secure briefings and tests.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
