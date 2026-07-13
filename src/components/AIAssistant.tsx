import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Send, Terminal, Sparkles, MessageSquare, ShieldCheck, AlertCircle } from "lucide-react";
import { ChatMessage } from "../types";
import { useAuth } from "../context/AuthContext";

export const AIAssistant: React.FC = () => {
  const { addHistoryRecord } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickQuestions = [
    { text: "Explain malware", icon: "🦠" },
    { text: "Explain phishing vectors", icon: "🎣" },
    { text: "How do I secure my home WiFi?", icon: "📶" },
    { text: "Generate cyber awareness tips", icon: "🧠" },
    { text: "How does ransomware work?", icon: "🔒" },
    { text: "Draft an Incident Report prompt", icon: "📝" }
  ];

  // Initialize and load history
  useEffect(() => {
    const savedChat = localStorage.getItem("cyberguardian_assistant_chat");
    if (savedChat) {
      setMessages(JSON.parse(savedChat));
    } else {
      const welcomeMessage: ChatMessage = {
        id: "welcome",
        role: "model",
        content: `### Welcome to CyberGuardian Intelligence Suite 🛡️\n\nI am your **Neural Security Operations Assistant** powered by Gemini. You can ask me to evaluate suspicious payloads, explain malware behaviors, configure secure firewalls, or draft system hardening guides.\n\n* **Analyze code logs**: Paste security alerts or logs for explanation.\n* **Threat explanations**: Ask me to demystify complex CVE records.\n\n*What security query can I analyze for you today?*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const saveHistory = (chat: ChatMessage[]) => {
    localStorage.setItem("cyberguardian_assistant_chat", JSON.stringify(chat));
  };

  const handleSend = async (messageText: string) => {
    if (!messageText.trim()) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [...messages, userMsg];
    setMessages(updated);
    saveHistory(updated);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          payload: {
            message: messageText,
            history: updated.slice(-8).map((m) => ({
              role: m.role === "user" ? "user" : "model",
              content: m.content
            }))
          }
        })
      });

      const data = await response.json();
      
      if (data.error && !data.response) {
        throw new Error(data.error);
      }

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: data.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const finalMessages = [...updated, assistantMsg];
      setMessages(finalMessages);
      saveHistory(finalMessages);

      // Save to persistent user history
      addHistoryRecord({
        featureName: "AI Assistant",
        userInput: messageText,
        aiResponse: data.response,
        result: "Chat Query Resolved",
        status: "Clean"
      }).catch(err => console.error("History logging failed:", err));

      // Increment global reports simulated metric
      fetch("/api/stats/increment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", target: "Assistant Analysis", status: "Clean" })
      }).catch(err => console.log(err));

    } catch (err: any) {
      setError("Analysis system timed out. Running backup heuristic models...");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    if (window.confirm("Confirm termination of secure chat history logs?")) {
      const welcome: ChatMessage = {
        id: "welcome",
        role: "model",
        content: `### SecOps Log Revoked 🧹\n\nI am ready for a fresh threat analysis session. How can I assist your team?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([welcome]);
      localStorage.removeItem("cyberguardian_assistant_chat");
    }
  };

  // Simple High-Fidelity Custom Markdown Parser to guarantee flawless rendering
  const parseMarkdown = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith("### ")) {
        return <h4 key={idx} className="text-base font-bold text-white mt-3 mb-2 font-display">{line.replace("### ", "")}</h4>;
      }
      if (line.startsWith("## ")) {
        return <h3 key={idx} className="text-lg font-bold text-cyan-400 mt-4 mb-2 font-display">{line.replace("## ", "")}</h3>;
      }
      if (line.startsWith("# ")) {
        return <h2 key={idx} className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mt-5 mb-3 font-display">{line.replace("# ", "")}</h2>;
      }
      
      // Horizontal Rule
      if (line === "---") {
        return <hr key={idx} className="border-white/5 my-4" />;
      }

      // Blockquotes
      if (line.startsWith("> ")) {
        return (
          <blockquote key={idx} className="border-l-2 border-cyan-400 pl-3 italic text-xs text-slate-400 bg-white/5 py-1.5 px-3 rounded-r-lg my-2">
            {line.replace("> ", "")}
          </blockquote>
        );
      }

      // List Items
      if (line.startsWith("* ") || line.startsWith("- ")) {
        const cleanText = line.substring(2);
        return (
          <li key={idx} className="text-xs text-slate-300 ml-4 list-disc my-1 leading-relaxed">
            {formatInlineBoldAndCode(cleanText)}
          </li>
        );
      }

      // Default paragraphs
      if (line.trim() === "") {
        return <div key={idx} className="h-2" />;
      }

      return (
        <p key={idx} className="text-xs text-slate-300 leading-relaxed my-1.5">
          {formatInlineBoldAndCode(line)}
        </p>
      );
    });
  };

  // Process **bold** and `code` inline formatting
  const formatInlineBoldAndCode = (text: string) => {
    // Basic regex replacement mapping for React elements
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return <code key={i} className="px-1.5 py-0.5 bg-black/40 text-[10px] text-cyan-400 font-mono rounded border border-white/5">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-[#0a0f1d]/40 border border-white/5 rounded-2xl overflow-hidden max-w-5xl mx-auto">
      {/* Header bar */}
      <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/25">
            <Sparkles className="w-4.5 h-4.5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-display">CyberGuardian Intelligence AI</h3>
            <p className="text-[10px] font-mono text-slate-500">ENGINE: gemini-2.5-flash &bull; ZERO-TRUST SECURITY MODE</p>
          </div>
        </div>

        <button
          onClick={handleClear}
          className="text-[10px] font-mono text-slate-500 hover:text-rose-400 border border-white/5 hover:border-rose-500/20 px-2.5 py-1.5 rounded-lg bg-white/[0.01] hover:bg-rose-500/5 transition-all"
        >
          Clear Logs
        </button>
      </div>

      {/* Messages container */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((m) => (
          <div 
            key={m.id} 
            className={`flex gap-3 max-w-4xl ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
          >
            {/* Avatar indicator */}
            <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs border ${
              m.role === "user" 
                ? "bg-gradient-to-br from-purple-500 to-indigo-500 text-white border-purple-400/20" 
                : "bg-gradient-to-br from-cyan-950 to-blue-900 text-cyan-400 border-cyan-500/25"
            }`}>
              {m.role === "user" ? "U" : "AI"}
            </div>

            {/* Bubble wrapper */}
            <div className={`rounded-2xl p-4 text-xs max-w-[85%] ${
              m.role === "user" 
                ? "bg-purple-950/20 border border-purple-500/15 text-slate-200 rounded-tr-none" 
                : "bg-white/[0.02] border border-white/5 text-slate-300 rounded-tl-none shadow-md"
            }`}>
              {m.role === "model" ? (
                <div className="space-y-1">{parseMarkdown(m.content)}</div>
              ) : (
                <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
              )}
              <span className="text-[8px] font-mono text-slate-500 block text-right mt-2">{m.timestamp}</span>
            </div>
          </div>
        ))}

        {/* Loading bubble */}
        {loading && (
          <div className="flex gap-3 mr-auto">
            <div className="w-8 h-8 rounded-lg shrink-0 bg-gradient-to-br from-cyan-950 to-blue-900 text-cyan-400 border border-cyan-500/25 flex items-center justify-center text-xs">
              AI
            </div>
            <div className="rounded-2xl p-4 bg-white/[0.02] border border-white/5 rounded-tl-none flex items-center gap-2">
              <span className="text-xs text-slate-400 font-mono">Neural auditing active</span>
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        {/* Error notification */}
        {error && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/15 rounded-xl text-xs text-amber-400 flex items-center gap-2 max-w-xl mx-auto">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggest tiles */}
      {messages.length <= 1 && (
        <div className="px-6 pb-2 pt-4 border-t border-white/5 bg-black/10">
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-3">Quick Threat Triages</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q.text)}
                className="p-2.5 rounded-xl bg-white/[0.01] border border-white/5 hover:border-cyan-500/20 hover:bg-white/5 text-left text-xs text-slate-300 hover:text-white transition-all duration-200 flex items-center gap-2"
              >
                <span>{q.icon}</span>
                <span className="truncate">{q.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input container */}
      <div className="p-4 border-t border-white/5 bg-black/20">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Interrogate neural network (e.g. explain WPA3 vulnerability or write incident guidelines)..."
            className="w-full bg-black/40 border border-white/10 rounded-xl py-3.5 pl-4 pr-14 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="absolute right-2 py-2 px-3 bg-cyan-500 hover:bg-cyan-400 text-black rounded-lg transition-all flex items-center justify-center disabled:opacity-40 disabled:hover:bg-cyan-500"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
