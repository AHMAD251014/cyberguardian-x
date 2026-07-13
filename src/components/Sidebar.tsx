import React from "react";
import { 
  Shield, Home, MessageSquare, Globe, Lock, Mail, FileCheck, 
  Heart, Terminal, BookOpen, FileText, User, Settings, LogOut, Cpu, LayoutDashboard, History
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface SidebarProps {
  activeTab: string;
  onChangeTab: (tab: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onChangeTab, onLogout }) => {
  const { user } = useAuth();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <Home className="w-4 h-4" /> },
    { id: "ai_assistant", label: "AI Security Assistant", icon: <MessageSquare className="w-4 h-4" />, badge: "AI" },
    { id: "url_scanner", label: "URL Scanner", icon: <Globe className="w-4 h-4" /> },
    { id: "password_checker", label: "Password Checker", icon: <Lock className="w-4 h-4" /> },
    { id: "email_analyzer", label: "Email Analyzer", icon: <Mail className="w-4 h-4" /> },
    { id: "file_scanner", label: "File Scanner", icon: <FileCheck className="w-4 h-4" /> },
    { id: "health_score", label: "Cyber Health Score", icon: <Heart className="w-4 h-4" />, badge: "Audit" },
    { id: "threat_intel", label: "Threat Intelligence", icon: <Terminal className="w-4 h-4" /> },
    { id: "learning", label: "Security Learning", icon: <BookOpen className="w-4 h-4" />, badge: "Quiz" },
    { id: "incident_response", label: "Incident Response", icon: <FileText className="w-4 h-4" /> },
    { id: "history", label: "Activity Ledger", icon: <History className="w-4 h-4" />, badge: "Logs" },
    { id: "profile", label: "My Profile", icon: <User className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> }
  ];

  return (
    <aside className="w-64 bg-[#0a0f1d] border-r border-white/5 flex flex-col h-full shrink-0 z-20">
      {/* Brand Header */}
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-lg flex items-center justify-center shadow-md shadow-cyan-500/10">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-white text-base tracking-tight font-display">
          CyberGuardian <span className="text-cyan-400">X</span>
        </span>
      </div>

      {/* Navigation Scroll Container */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-white/5 text-cyan-400 border border-white/10"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={`${isActive ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300 transition-colors"}`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`px-1.5 py-0.5 text-[8px] font-mono font-bold rounded-md ${
                  item.badge === "AI" 
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/10" 
                    : item.badge === "Audit" 
                      ? "bg-purple-500/10 text-purple-400 border border-purple-500/10"
                      : "bg-amber-500/10 text-amber-400 border border-amber-500/10"
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Dynamic Admin Row */}
        {user?.role === "admin" && (
          <button
            onClick={() => onChangeTab("admin")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
              activeTab === "admin"
                ? "bg-white/5 text-purple-400 border border-white/10"
                : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.02]"
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-purple-500" />
            <span>Admin Control Panel</span>
            <span className="ml-auto px-1.5 py-0.5 text-[8px] font-mono font-bold rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/10">
              SYS
            </span>
          </button>
        )}
      </nav>

      {/* User Footer Account summary */}
      {user && (
        <div className="p-4 border-t border-white/5 bg-black/25">
          <div className="flex items-center gap-3 mb-3">
            <img
              src={user.avatar}
              alt={user.username}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-white/10"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate font-display">
                {user.username}
              </div>
              <div className="text-[9px] font-mono text-slate-500 truncate">
                {user.role === "admin" ? "🛡️ SecOps Administrator" : "User Node Active"}
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 hover:text-rose-300 hover:bg-rose-500/5 border border-transparent hover:border-rose-500/10 rounded-lg transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            Terminate Node
          </button>
        </div>
      )}
    </aside>
  );
};
