import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Filter, Calendar, Trash2, Download, Eye, X, 
  MessageSquare, ShieldAlert, KeyRound, Mail, FileCheck, FileText, 
  BookOpen, Bookmark, ChevronDown, CheckCircle, RefreshCw, AlertTriangle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { HistoryRecord } from "../types";

export const History: React.FC = () => {
  const { getHistory, deleteHistoryRecord, clearHistory } = useAuth();
  
  const [historyItems, setHistoryItems] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedFeature, setSelectedFeature] = useState<string>("All");
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>("All"); // "All" | "Today" | "Week" | "Month"
  
  // Modal states
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchHistoryData = async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      setHistoryItems(data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryData();
  }, []);

  const handleDeleteRecord = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening modal
    if (confirm("Are you sure you want to remove this record from your security logs?")) {
      const success = await deleteHistoryRecord(id);
      if (success) {
        setHistoryItems(prev => prev.filter(item => item.id !== id));
        showToast("Record removed successfully.");
      }
    }
  };

  const handleClearAllHistory = async () => {
    const success = await clearHistory();
    if (success) {
      setHistoryItems([]);
      setShowClearConfirm(false);
      showToast("All security log history cleared successfully.");
    }
  };

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Filter features
  const features = ["All", "AI Assistant", "URL Scanner", "Password Security", "Email Analyzer", "File Hash Scanner", "Incident Report", "Cyber Health Assessment", "Learning Lessons", "Saved Bookmarks"];

  // Perform client side search and filtering
  const filteredHistory = historyItems.filter(item => {
    // Feature filter
    if (selectedFeature !== "All" && item.featureName !== selectedFeature) {
      return false;
    }

    // Search query filter (search input, output, result)
    const matchesSearch = 
      item.userInput.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.aiResponse.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.result.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.featureName.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // Date filter
    if (selectedDateFilter === "All") return true;
    
    const recordDate = new Date(item.date);
    const today = new Date();
    today.setHours(0,0,0,0);
    recordDate.setHours(0,0,0,0);

    if (selectedDateFilter === "Today") {
      return recordDate.getTime() === today.getTime();
    } else if (selectedDateFilter === "Week") {
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(today.getDate() - 7);
      return recordDate >= sevenDaysAgo;
    } else if (selectedDateFilter === "Month") {
      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(today.getDate() - 30);
      return recordDate >= thirtyDaysAgo;
    }

    return true;
  });

  const getFeatureIcon = (feature: string) => {
    switch (feature) {
      case "AI Assistant":
        return <MessageSquare className="w-4 h-4 text-cyan-400" />;
      case "URL Scanner":
        return <ShieldAlert className="w-4 h-4 text-teal-400" />;
      case "Password Security":
        return <KeyRound className="w-4 h-4 text-amber-400" />;
      case "Email Analyzer":
        return <Mail className="w-4 h-4 text-purple-400" />;
      case "File Hash Scanner":
        return <FileCheck className="w-4 h-4 text-emerald-400" />;
      case "Incident Report":
        return <FileText className="w-4 h-4 text-rose-400" />;
      case "Cyber Health Assessment":
        return <CheckCircle className="w-4 h-4 text-blue-400" />;
      case "Learning Lessons":
        return <BookOpen className="w-4 h-4 text-indigo-400" />;
      case "Saved Bookmarks":
        return <Bookmark className="w-4 h-4 text-pink-400" />;
      default:
        return <FileText className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const cleanStatus = status.toLowerCase();
    if (cleanStatus.includes("dangerous") || cleanStatus.includes("infected") || cleanStatus.includes("high") || cleanStatus.includes("weak")) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/15 text-rose-400 border border-rose-500/10">{status}</span>;
    }
    if (cleanStatus.includes("suspicious") || cleanStatus.includes("medium")) {
      return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/10">{status}</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/10">{status}</span>;
  };

  // Download record report
  const downloadReport = (record: HistoryRecord) => {
    const reportText = `==================================================
CYBERGUARDIAN X SECURITY INTELLIGENCE REPORT
==================================================
Feature Module : ${record.featureName}
Scan ID        : ${record.id}
Date Compiled  : ${record.date} at ${record.time}
Risk Status    : ${record.status.toUpperCase()}
Result Summary : ${record.result}

--------------------------------------------------
USER SECURITY INPUT DATA:
--------------------------------------------------
${record.userInput}

--------------------------------------------------
AI EXPERT DIAGNOSTICS & REMEDIATION:
--------------------------------------------------
${record.aiResponse || "No secondary AI analysis record found."}

==================================================
REPORT END • CONFIDENTIAL DOCUMENT
==================================================`;

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `CyberGuardian_Report_${record.featureName.replace(/\s+/g, "_")}_${record.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Report compiled and downloaded successfully.");
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      {/* Toast Notification */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl shadow-2xl flex items-center gap-2.5 backdrop-blur-md"
          >
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-semibold text-slate-200">{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-display">SecOps Activity Ledger</h1>
          <p className="text-xs text-slate-400 mt-1">Audit, analyze, and manage secure persistent history of your scans, vulnerability checks, and AI chats.</p>
        </div>
        
        {historyItems.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-xl text-xs font-bold transition-all flex items-center gap-2 self-start md:self-auto cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Wipe Security History
          </button>
        )}
      </div>

      {/* SEARCH AND FILTERS PANEL */}
      <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search through audit history, inputs, and intelligence findings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
            />
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-xl px-3 py-1.5 self-start lg:self-auto">
            <Calendar className="w-4 h-4 text-slate-500" />
            <select
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-300 focus:outline-none pr-4 cursor-pointer"
            >
              <option value="All" className="bg-[#0d1220]">All Times</option>
              <option value="Today" className="bg-[#0d1220]">Today</option>
              <option value="Week" className="bg-[#0d1220]">Last 7 Days</option>
              <option value="Month" className="bg-[#0d1220]">This Month</option>
            </select>
          </div>
        </div>

        {/* Feature Tags Horizontal Scroller */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            Filter by Security Module
          </label>
          <div className="flex flex-wrap gap-2">
            {features.map((feat) => (
              <button
                key={feat}
                onClick={() => setSelectedFeature(feat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  selectedFeature === feat
                    ? "bg-cyan-500/10 border-cyan-400 text-cyan-300"
                    : "bg-black/30 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10"
                }`}
              >
                {feat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* HISTORY ITEMS LIST */}
      {loading ? (
        <div className="bg-[#0a0f1d]/40 border border-white/5 rounded-2xl p-16 flex flex-col items-center justify-center space-y-4">
          <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Decrypting security archives...</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="bg-[#0a0f1d]/40 border border-white/5 rounded-2xl p-16 flex flex-col items-center justify-center text-center space-y-3">
          <Search className="w-12 h-12 text-slate-600" />
          <h3 className="text-sm font-bold text-slate-300">No Security Records Located</h3>
          <p className="text-xs text-slate-500 max-w-sm">No activity records match your filter criteria, or you haven't run any diagnostic features on your account yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest pl-1">
            Displaying {filteredHistory.length} ledger entry documents
          </p>
          
          <div className="space-y-3">
            {filteredHistory.map((item) => (
              <motion.div
                key={item.id}
                layoutId={`card-${item.id}`}
                onClick={() => setSelectedRecord(item)}
                className="bg-[#0a0f1d]/60 border border-white/5 hover:border-cyan-500/20 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all cursor-pointer group hover:bg-[#0d152c]/50"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-cyan-500/20 group-hover:bg-cyan-500/5 transition-all flex-shrink-0 mt-0.5">
                    {getFeatureIcon(item.featureName)}
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">{item.featureName}</h4>
                      {getStatusBadge(item.status)}
                    </div>
                    
                    <p className="text-xs text-slate-400 line-clamp-1 pr-6 max-w-2xl font-mono">
                      {item.userInput}
                    </p>
                    
                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                      <span>ID: {item.id}</span>
                      <span>•</span>
                      <span>{item.date}</span>
                      <span>{item.time}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto border-t md:border-t-0 border-white/5 pt-2.5 md:pt-0 w-full md:w-auto justify-end">
                  <button
                    onClick={(e) => { e.stopPropagation(); downloadReport(item); }}
                    title="Download Report"
                    className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/20 hover:text-cyan-400 text-slate-400 transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setSelectedRecord(item); }}
                    title="Inspect Log"
                    className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/20 hover:text-cyan-400 text-slate-400 transition-all cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteRecord(item.id, e)}
                    title="Purge Log"
                    className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/5 hover:bg-rose-500/15 hover:border-rose-500/20 hover:text-rose-400 text-slate-400 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* DETAIL INSPECTOR MODAL */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecord(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-3xl bg-[#070b14] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative z-10 flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className="p-5 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-cyan-950/20 to-black">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    {getFeatureIcon(selectedRecord.featureName)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">{selectedRecord.featureName} Log</h3>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono mt-0.5">
                      <span>ID: {selectedRecord.id}</span>
                      <span>•</span>
                      <span>{selectedRecord.date} {selectedRecord.time}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {getStatusBadge(selectedRecord.status)}
                  <button 
                    onClick={() => setSelectedRecord(null)}
                    className="p-1 text-slate-500 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-6 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
                {/* User Input Section */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-mono font-bold uppercase text-slate-500 tracking-wider">User Input Identity</h5>
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl font-mono text-xs text-slate-300 break-words whitespace-pre-wrap">
                    {selectedRecord.userInput}
                  </div>
                </div>

                {/* AI / Output findings */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-mono font-bold uppercase text-slate-500 tracking-wider">Analysis Result & AI Remediation</h5>
                  {selectedRecord.aiResponse ? (
                    <div className="p-5 bg-[#0a0f1d]/40 border border-white/5 rounded-xl text-xs text-slate-300 space-y-3 prose prose-invert prose-xs max-w-none">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                        <span className="font-bold text-white flex items-center gap-1.5 font-sans">
                          <CheckCircle className="w-4 h-4 text-cyan-400" />
                          Expert AI Diagnostics
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">Compiled on server</span>
                      </div>
                      
                      {/* Formatted body */}
                      <div className="font-sans leading-relaxed whitespace-pre-wrap">
                        {selectedRecord.aiResponse}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-black/20 border border-dashed border-white/5 rounded-xl text-center text-xs text-slate-500 py-6">
                      No advanced diagnostics were requested for this item. Outcome status is standard "{selectedRecord.result || selectedRecord.status}".
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-white/5 bg-black/40 flex items-center justify-between">
                <button
                  onClick={() => {
                    if (confirm("Permanently wipe this entry from security archives?")) {
                      deleteHistoryRecord(selectedRecord.id);
                      setHistoryItems(prev => prev.filter(i => i.id !== selectedRecord.id));
                      setSelectedRecord(null);
                      showToast("Ledger entry permanently purged.");
                    }
                  }}
                  className="px-3.5 py-2 bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/10 text-rose-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Purge From Ledger
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => downloadReport(selectedRecord)}
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Intelligence Report
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CLEAR ALL LEDGERS DIALOG */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80"
              onClick={() => setShowClearConfirm(false)}
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#0c0f1d] border border-red-500/20 rounded-2xl p-6 space-y-4 relative z-10"
            >
              <div className="flex items-center gap-3 text-rose-400">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
                <h3 className="text-base font-bold font-display">Confirm State Log Purge</h3>
              </div>
              
              <p className="text-xs text-slate-300 leading-relaxed">
                This will permanently delete <strong className="text-white">all scans, reports, AI chats, and educational progress records</strong> linked to your SecOps account. This action is cryptographically irreversible. Do you wish to proceed?
              </p>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearAllHistory}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Confirm Deep Wipe
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
