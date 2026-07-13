import React, { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LandingPage } from "./components/LandingPage";
import { Login } from "./components/Login";
import { Sidebar } from "./components/Sidebar";
import { DashboardHome } from "./components/DashboardHome";
import { AIAssistant } from "./components/AIAssistant";
import { URLScanner } from "./components/URLScanner";
import { PasswordSecurity } from "./components/PasswordSecurity";
import { EmailPhishing } from "./components/EmailPhishing";
import { FileScanner } from "./components/FileScanner";
import { CyberHealthScore } from "./components/CyberHealthScore";
import { ThreatIntelligence } from "./components/ThreatIntelligence";
import { SecurityLearning } from "./components/SecurityLearning";
import { IncidentResponse } from "./components/IncidentResponse";
import { History } from "./components/History";

// Core App Container Router
const AppContent: React.FC = () => {
  const { user, logout, updateAvatar, updateRole, updateUserScoreHistory, addBadge } = useAuth();
  const [showLogin, setShowLogin] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Settings states
  const [sandboxMode, setSandboxMode] = useState<boolean>(true);
  const [alertsEnabled, setAlertsEnabled] = useState<boolean>(true);

  // Profile avatar options
  const avatarOptions = [
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
  ];

  // If no active authenticated session, show landing platform or login panel
  if (!user) {
    if (showLogin) {
      return <Login onBackToLanding={() => setShowLogin(false)} />;
    }
    return <LandingPage onEnterPortal={() => setShowLogin(true)} />;
  }

  // Active view content mapper
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardHome onNavigate={setActiveTab} />;
      case "ai_assistant":
        return <AIAssistant />;
      case "url_scanner":
        return <URLScanner />;
      case "password_checker":
        return <PasswordSecurity />;
      case "email_analyzer":
        return <EmailPhishing />;
      case "file_scanner":
        return <FileScanner />;
      case "health_score":
        return <CyberHealthScore />;
      case "threat_intel":
        return <ThreatIntelligence />;
      case "learning":
        return <SecurityLearning />;
      case "incident_response":
        return <IncidentResponse />;
      case "history":
        return <History />;
      
      case "profile":
        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div>
              <h1 className="text-2xl font-bold text-white font-display">SecOps Node Profile</h1>
              <p className="text-xs text-slate-400 mt-1">Manage cryptographic account credentials, system clearance parameters, and awarded security achievements.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Profile Card */}
              <div className="md:col-span-4 bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 flex flex-col items-center text-center">
                <img 
                  src={user.avatar} 
                  alt={user.username} 
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-full border-2 border-cyan-400 object-cover shadow-[0_0_15px_rgba(34,211,238,0.2)] mb-4"
                />
                <h3 className="text-base font-bold text-white font-display">{user.username}</h3>
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase mt-0.5">{user.role === "admin" ? "🛡️ System Administrator" : "Active Security Node"}</span>
                <span className="text-[10px] font-mono text-slate-400 mt-2">{user.email}</span>

                <div className="mt-6 border-t border-white/5 pt-5 w-full space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Registered On</span>
                    <span className="text-slate-300 font-mono">{user.createdAt}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Security Clearance</span>
                    <button 
                      onClick={() => updateRole(user.role === "admin" ? "user" : "admin")}
                      className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/10 cursor-pointer"
                    >
                      {user.role === "admin" ? "Admin (Toggle)" : "User (Toggle)"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Side Settings & badges */}
              <div className="md:col-span-8 space-y-6">
                {/* Avatar selection */}
                <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Configure Cybernetic Identity Avatar</h4>
                  <div className="flex gap-3.5">
                    {avatarOptions.map((opt, idx) => (
                      <button 
                        key={idx}
                        onClick={() => updateAvatar(opt)}
                        className={`w-12 h-12 rounded-full overflow-hidden border-2 cursor-pointer transition-all ${
                          user.avatar === opt ? "border-cyan-400 scale-105 shadow-[0_0_10px_rgba(34,211,238,0.3)]" : "border-white/5 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <img src={opt} alt="Avatar option" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Achieved Badges */}
                <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Credential Badges Earned</h4>
                  <div className="flex flex-wrap gap-2.5">
                    {user.badges.map((b, idx) => (
                      <span 
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-purple-600/10 border border-purple-500/20 text-purple-400 text-xs font-semibold flex items-center gap-1.5 shadow-[0_0_10px_rgba(139,92,246,0.05)]"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                        {b}
                      </span>
                    ))}
                    <button 
                      onClick={() => addBadge("SOC Defender")}
                      className="px-2.5 py-1 text-[10px] text-slate-500 border border-dashed border-white/10 rounded-xl hover:border-white/20 hover:text-slate-300 font-mono transition-colors"
                    >
                      + Grant Badge
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "settings":
        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div>
              <h1 className="text-2xl font-bold text-white font-display">System Settings</h1>
              <p className="text-xs text-slate-400 mt-1">Configure localized security layers, hardware simulation parameters, and clearing state caches.</p>
            </div>

            <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Isolated Simulation Sandbox</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Force local diagnostic modules to operate completely detached from outer networks.</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={sandboxMode} 
                  onChange={(e) => setSandboxMode(e.target.checked)}
                  className="accent-cyan-400 w-4.5 h-4.5 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Automated Threat Alert Flags</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Permit the UI dashboard to generate real-time visual system warnings.</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={alertsEnabled} 
                  onChange={(e) => setAlertsEnabled(e.target.checked)}
                  className="accent-cyan-400 w-4.5 h-4.5 cursor-pointer"
                />
              </div>

              <div className="pt-4 flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="text-left">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">System State Hard Wipe</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">This action purges all local storage audits, badges, and authenticated profile cache.</p>
                </div>
                <button 
                  onClick={() => {
                    localStorage.clear();
                    window.location.reload();
                  }}
                  className="px-5 py-2.5 bg-rose-600/10 border border-rose-500/20 hover:bg-rose-600/20 text-rose-400 rounded-xl text-xs font-bold transition-all"
                >
                  Purge Application Memory
                </button>
              </div>
            </div>
          </div>
        );

      case "admin":
        return (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div>
              <h1 className="text-2xl font-bold text-white font-display">SecOps Command Center</h1>
              <p className="text-xs text-slate-400 mt-1">Operational systems logging, threat intelligence counters, and automated localized diagnostics.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 text-center">
                <span className="text-[9px] uppercase font-mono text-slate-500 block mb-1">Authenticated Nodes</span>
                <span className="text-3xl font-extrabold font-mono text-cyan-400">1,248</span>
              </div>
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 text-center">
                <span className="text-[9px] uppercase font-mono text-slate-500 block mb-1">SecOps Active Clusters</span>
                <span className="text-3xl font-extrabold font-mono text-purple-400">92</span>
              </div>
              <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 text-center">
                <span className="text-[9px] uppercase font-mono text-slate-500 block mb-1">Simulated Firewalls</span>
                <span className="text-3xl font-extrabold font-mono text-emerald-400">99.8%</span>
              </div>
            </div>

            <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Live Host Cluster Operations Logs</h4>
              <div className="bg-black/40 border border-white/10 rounded-xl p-4 font-mono text-[10.5px] text-slate-400 space-y-1.5 overflow-x-auto">
                <p className="text-cyan-400">[SYSTEM ALERT] - Enforcing zero-trust state validations across port 3000...</p>
                <p className="text-slate-500">[LOG] - Registered host heartbeat ping: successfully acknowledged.</p>
                <p className="text-slate-500">[LOG] - Memory partition isolation index mapped at address block 0xFF4A10.</p>
                <p className="text-amber-400">[WARNING] - Sub-module scanning completed on suspect file buffer arrays.</p>
                <p className="text-purple-400">[SEC-ENG] - Initialized secure server connection proxy with Gemini Core.</p>
              </div>
            </div>
          </div>
        );

      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-black overflow-hidden font-sans antialiased text-slate-200">
      {/* Fixed Sidebar component navigation */}
      <Sidebar 
        activeTab={activeTab} 
        onChangeTab={setActiveTab} 
        onLogout={logout} 
      />

      {/* Primary scroll container panel */}
      <main className="flex-1 overflow-y-auto bg-black relative px-6 md:px-10 py-8">
        {/* Subtle decorative background lights */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full filter blur-[120px] pointer-events-none z-0" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full filter blur-[120px] pointer-events-none z-0" />
        
        {/* Render page tabs dynamically */}
        <div className="relative z-10">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
