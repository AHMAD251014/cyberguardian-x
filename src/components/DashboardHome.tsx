import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { 
  ShieldAlert, Activity, Cpu, Globe, CheckCircle2, ChevronRight, Play, Award, Zap, AlertTriangle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface DashboardHomeProps {
  onNavigate: (tab: string) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [liveLog, setLiveLog] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({
    scanned: 12402,
    alerts: 142,
    incidents: 0
  });

  // Calculate current score
  const latestScoreItem = user?.healthScoreHistory?.[user.healthScoreHistory.length - 1];
  const currentScore = latestScoreItem ? latestScoreItem.score : 85;

  // Chart data
  const threatLogData = [
    { name: "Mon", scans: 1400, blocked: 12 },
    { name: "Tue", scans: 1800, blocked: 24 },
    { name: "Wed", scans: 1600, blocked: 15 },
    { name: "Thu", scans: 2200, blocked: 35 },
    { name: "Fri", scans: 2500, blocked: 42 },
    { name: "Sat", scans: 1900, blocked: 18 },
    { name: "Mon", scans: 2700, blocked: 51 }
  ];

  // Simulating Live SOC threat log feed
  useEffect(() => {
    const defaultLogs = [
      { id: 1, type: "WAF BLOCK", desc: "XSS attempt blocked on port 443", status: "Critical", time: "1s ago", ip: "185.220.101.4" },
      { id: 2, type: "API SHIELD", desc: "Rate limiter throttled malicious agent", status: "Warning", time: "2m ago", ip: "92.122.9.21" },
      { id: 3, type: "DNS SECURE", desc: "Prevented routing to phishing host", status: "Safe", time: "5m ago", ip: "114.23.49.19" },
      { id: 4, type: "AUTH REJECT", desc: "Incorrect SHA-512 admin sign-on key", status: "Warning", time: "12m ago", ip: "203.49.201.2" }
    ];
    setLiveLog(defaultLogs);

    const interval = setInterval(() => {
      // Simulate random background scans
      setMetrics((prev) => ({
        ...prev,
        scanned: prev.scanned + Math.floor(Math.random() * 4) + 1,
        alerts: prev.alerts + (Math.random() > 0.85 ? 1 : 0)
      }));

      // Simulate live incoming attack events
      if (Math.random() > 0.6) {
        const types = ["SSL EXPIRED CHECK", "SMTP TAMPER", "SQLi ATTACK SHIELD", "SSH BRUTE FORCE BLOCK"];
        const descs = ["Isolated unencrypted client payload", "Mail client filtered header payload", "Intercepted SELECT union exploit attempt", "SSH session locked after 5 failed keys"];
        const statuses = ["Warning", "Safe", "Critical", "Critical"];
        const ips = [
          `${Math.floor(Math.random() * 220) + 10}.${Math.floor(Math.random() * 240)}.${Math.floor(Math.random() * 240)}.${Math.floor(Math.random() * 240)}`
        ];
        
        const newEvent = {
          id: Date.now(),
          type: types[Math.floor(Math.random() * types.length)],
          desc: descs[Math.floor(Math.random() * descs.length)],
          status: statuses[Math.floor(Math.random() * statuses.length)],
          time: "Just now",
          ip: ips[0]
        };

        setLiveLog((prev) => {
          const list = [newEvent, ...prev];
          return list.slice(0, 6);
        });
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 w-full text-slate-100 max-w-7xl mx-auto p-1">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-display">
            SecOps Control Room
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time visual telemetry, threat diagnostics, and automated neural network defenses.
          </p>
        </div>
        
        {/* API connection status */}
        <div className="flex items-center gap-4 bg-[#0a0f1d] border border-white/5 rounded-xl px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">System Live</span>
          </div>
          <div className="h-4 w-[1px] bg-white/5" />
          <div className="text-[10px] font-mono text-cyan-400">
            Node: COG_ALPHA_STABLE
          </div>
        </div>
      </div>

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Perimeter Scans</span>
            <div className="text-3xl font-bold font-mono text-white mt-1">
              {metrics.scanned.toLocaleString()}
            </div>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1">
              +14.2% increased capacity
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/10">
            <Activity className="w-5 h-5" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500/20 to-blue-500/20" />
        </div>

        <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Shield Blocks Active</span>
            <div className="text-3xl font-bold font-mono text-white mt-1">
              {metrics.alerts}
            </div>
            <span className="text-[10px] text-cyan-400 flex items-center gap-1 mt-1">
              Zero active penetration leaks
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/10">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500/20 to-pink-500/20" />
        </div>

        <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Cyber Academy Rank</span>
            <div className="text-2xl font-bold text-white mt-1 truncate max-w-[150px]">
              {user?.badges?.length && user.badges.length > 1 ? user.badges[user.badges.length - 1] : "Sentinel Novice"}
            </div>
            <span className="text-[10px] text-purple-400 flex items-center gap-1 mt-1.5">
              Completed {user?.completedLessons?.length || 0} secure modules
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/10">
            <Award className="w-5 h-5" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500/20 to-teal-500/20" />
        </div>
      </div>

      {/* Main Grid: Telemetry map & score details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recharts Trend & Live Map */}
        <div className="lg:col-span-8 space-y-6">
          {/* Cyber Health Score Audit Summary */}
          <div className="bg-gradient-to-br from-[#0a0f1d] to-[#040813] border border-white/10 rounded-2xl p-6 relative overflow-hidden">
            {/* Glowing background elements */}
            <div className="absolute -right-20 -top-20 w-44 h-44 bg-cyan-500/10 rounded-full blur-3xl" />
            <div className="absolute -left-20 -bottom-20 w-44 h-44 bg-purple-500/10 rounded-full blur-3xl" />
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Score circle */}
              <div className="md:col-span-4 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/5 pb-4 md:pb-0 md:pr-4">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="7" fill="transparent" className="text-slate-900" />
                    <circle 
                      cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="7" fill="transparent" 
                      strokeDasharray="339.12" 
                      strokeDashoffset={339.12 - (339.12 * currentScore) / 100} 
                      className={`${currentScore >= 80 ? "text-cyan-400" : currentScore >= 50 ? "text-amber-400" : "text-rose-500"} transition-all duration-1000`} 
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold font-mono text-white tracking-tighter">
                      {currentScore}
                    </span>
                    <span className="text-[8px] uppercase tracking-widest font-bold text-slate-500">
                      POSTURE
                    </span>
                  </div>
                </div>
                <div className="text-xs font-bold text-slate-300 mt-2">Cyber Health Index</div>
              </div>

              {/* Status report */}
              <div className="md:col-span-8 space-y-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-lg font-bold text-white font-display">
                    Your Cyber Security Posture is {currentScore >= 80 ? "Optimized" : currentScore >= 50 ? "Vulnerable" : "Critical"}
                  </h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  CyberGuardian X performed an architectural risk evaluation based on your active endpoints, credential entropy, and network policies. {currentScore >= 80 ? "You have achieved robust zero-trust alignment, but should regularly verify your active API keys." : "Urgent vulnerabilities were detected regarding weak multi-factor policies and recycled master credentials."}
                </p>

                <div className="flex gap-4 pt-1">
                  <button 
                    onClick={() => onNavigate("health_score")}
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold rounded-lg transition-all"
                  >
                    Run Full Posture Audit
                  </button>
                  <button 
                    onClick={() => onNavigate("learning")}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold rounded-lg transition-all"
                  >
                    Harden via Lessons
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recharts scan history graph */}
          <div className="bg-[#0a0f1d]/50 border border-white/5 rounded-2xl p-5">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider">
                  Threat Triage Timeline
                </h3>
                <span className="text-[10px] text-slate-500">
                  Daily scanning metrics vs detected signal spikes
                </span>
              </div>
              <div className="flex items-center gap-4 text-[10px] font-mono">
                <div className="flex items-center gap-1.5 text-cyan-400">
                  <span className="w-2 h-2 rounded bg-cyan-400" />
                  Scans Completed
                </div>
                <div className="flex items-center gap-1.5 text-purple-400">
                  <span className="w-2 h-2 rounded bg-purple-400" />
                  Blocks Synthesized
                </div>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={threatLogData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={9} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0a0f1d", borderColor: "rgba(255,255,255,0.1)", borderRadius: "8px" }}
                    labelStyle={{ color: "#94a3b8", fontSize: "10px", fontWeight: "bold" }}
                    itemStyle={{ fontSize: "11px" }}
                  />
                  <Area type="monotone" dataKey="scans" stroke="#22d3ee" fillOpacity={1} fill="url(#colorScans)" strokeWidth={1.5} />
                  <Area type="monotone" dataKey="blocked" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorBlocked)" strokeWidth={1.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: Simulated live threat feed logs */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Access Grid */}
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Neural Scanning Launchpad
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => onNavigate("url_scanner")}
                className="p-3 rounded-xl bg-white/5 border border-white/15 hover:border-cyan-400/30 text-left hover:bg-white/[0.08] transition-all group"
              >
                <div className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                  URL Recon &rarr;
                </div>
                <div className="text-[10px] text-slate-500 mt-1">SSL & DNS Checks</div>
              </button>

              <button 
                onClick={() => onNavigate("password_checker")}
                className="p-3 rounded-xl bg-white/5 border border-white/15 hover:border-purple-400/30 text-left hover:bg-white/[0.08] transition-all group"
              >
                <div className="text-xs font-bold text-white group-hover:text-purple-400 transition-colors">
                  Pass Auditor &rarr;
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Entropy grading</div>
              </button>

              <button 
                onClick={() => onNavigate("email_analyzer")}
                className="p-3 rounded-xl bg-white/5 border border-white/15 hover:border-amber-400/30 text-left hover:bg-white/[0.08] transition-all group"
              >
                <div className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">
                  Phish Triage &rarr;
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Email scanning</div>
              </button>

              <button 
                onClick={() => onNavigate("file_scanner")}
                className="p-3 rounded-xl bg-white/5 border border-white/15 hover:border-emerald-400/30 text-left hover:bg-white/[0.08] transition-all group"
              >
                <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                  File Sandbox &rarr;
                </div>
                <div className="text-[10px] text-slate-500 mt-1">SHA-256 analysis</div>
              </button>
            </div>
          </div>

          {/* Incident Feed Logger */}
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 relative overflow-hidden">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Live SecOps Firewall Feed
              </h3>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest">Streaming</span>
              </div>
            </div>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {liveLog.map((log) => (
                <div 
                  key={log.id} 
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                      log.status === "Critical" 
                        ? "bg-red-500/15 text-red-400 border border-red-500/10" 
                        : log.status === "Warning"
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/10"
                          : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/10"
                    }`}>
                      {log.type}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">{log.time}</span>
                  </div>
                  <p className="text-[10.5px] font-medium text-slate-300 leading-tight">
                    {log.desc}
                  </p>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 border-t border-white/5 pt-1.5">
                    <span>Target IP: {log.ip}</span>
                    <span className="text-cyan-400/80">Secured</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
