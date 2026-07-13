import React, { useState } from "react";
import { motion } from "motion/react";
import { Shield, Cpu, Activity, Lock, CheckCircle, Terminal, HelpCircle, ExternalLink, Sparkles, MessageSquare, ArrowRight } from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
  onLoginClick: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onLoginClick }) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { value: "99.9%", label: "Detection Accuracy", description: "Near-zero false positive rate" },
    { value: "< 5ms", label: "Response Latency", description: "Real-time automated mitigations" },
    { value: "50k+", label: "Assets Guarded", description: "Trusted by next-gen startups" },
    { value: "12M+", label: "Scans Automated", description: "Continuous AI perimeter audits" }
  ];

  const features = [
    {
      icon: <Cpu className="w-6 h-6 text-cyan-400" />,
      title: "Gemini-Powered SecOps",
      description: "Harness neural security intelligence to automatically dissect malware patterns, triage alert logs, and craft containment scripts."
    },
    {
      icon: <Activity className="w-6 h-6 text-emerald-400" />,
      title: "Real-Time URL Recon",
      description: "Instantly screen destination domains using SSL analysis, WHOIS registries, and comprehensive reputation databases."
    },
    {
      icon: <Lock className="w-6 h-6 text-purple-400" />,
      title: "Entropy Password Vaulting",
      description: "Measure the bit-strength and cracking vectors of your system passwords and instantly synthesize unbreakable passphrases."
    },
    {
      icon: <Shield className="w-6 h-6 text-blue-400" />,
      title: "NIST Incident Response",
      description: "Instantly draft incident containment, eradication, and recovery reports following top cybersecurity defense guidelines."
    },
    {
      icon: <Terminal className="w-6 h-6 text-rose-400" />,
      title: "Phishing Signal Decoding",
      description: "Paste suspicious emails and let our AI expose social engineering vectors, fake anchor links, and structural urgency patterns."
    },
    {
      icon: <Sparkles className="w-6 h-6 text-yellow-400" />,
      title: "Security Academy Roadmap",
      description: "Master real-world defense exercises from Beginner to Advanced levels in Network, Cloud, Web, and Malware analysis."
    }
  ];

  const faqs = [
    {
      q: "How does CyberGuardian X utilize AI for cyber threat detection?",
      a: "CyberGuardian X connects directly to Gemini's natural language and code intelligence models to perform deep semantic triages. It evaluates the psychology of emails, translates obscure code anomalies into plain English, dissects complex CVE catalogs, and generates precise remediation steps tailored to your host OS."
    },
    {
      q: "Is my scanning data stored or transmitted securely?",
      a: "Absolutely. All scan data, file signatures, and pasted text are fully isolated. We execute calculations (such as SHA-256 hashing) directly inside the secure sandbox of your browser. API calls are proxied server-side using secure JWT and cryptographic standards."
    },
    {
      q: "What is the Cyber Health Score and how is it calculated?",
      a: "The Cyber Health Score is a holistic evaluation mechanism modeled on ISO 27001 and CIS Controls. It grades your digital setup out of 100 based on a 15-question cybersecurity posture questionnaire, generating an immediate task list of items you must patch."
    },
    {
      q: "Can I use CyberGuardian X without an API key?",
      a: "Yes! CyberGuardian X includes a beautiful and highly intelligent Local Threat Intelligence Fallback engine. While we recommend inputting a Gemini API Key for deep real-time neural audits, our automated local heuristics ensure full platform capability out of the box."
    }
  ];

  return (
    <div className="min-h-screen bg-[#02040a] text-slate-100 flex flex-col font-sans relative overflow-x-hidden">
      {/* Background glowing gradients */}
      <div className="absolute top-[-200px] right-[-100px] w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-150px] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Navigation header */}
      <nav className="border-b border-white/5 backdrop-blur-md sticky top-0 z-50 px-6 py-4 md:px-12 flex justify-between items-center bg-[#02040a]/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white font-display">
            CyberGuardian <span className="text-cyan-400">X</span>
          </span>
        </div>

        <div className="hidden md:flex gap-8 text-sm font-medium text-slate-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#stats" className="hover:text-white transition-colors">Intelligence</a>
          <a href="#faq" className="hover:text-white transition-colors">Security FAQ</a>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={onLoginClick}
            className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </button>
          <button 
            onClick={onGetStarted}
            className="px-5 py-2 text-sm font-semibold bg-white text-black rounded-full shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:bg-slate-200 transition-all hover:scale-105 active:scale-95"
          >
            Launch Console
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 py-16 md:py-28 md:px-12 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        <div className="lg:col-span-6 flex flex-col justify-center text-left">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full w-fit mb-6"
          >
            <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span className="text-[10px] uppercase tracking-widest font-bold text-cyan-400 font-mono">
              Next-Gen AI SecOps Suite
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold leading-[1.1] text-white mb-6 font-display"
          >
            Next-Gen AI <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500">
              Cyber Defense
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-slate-400 mb-8 leading-relaxed max-w-xl"
          >
            CyberGuardian X leverages Google Gemini models to predict, dissect, and remediate cyber vulnerabilities instantly. Protect your digital identity and credentials in minutes.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center gap-4"
          >
            <button 
              onClick={onGetStarted}
              className="px-8 py-4 bg-cyan-500 text-black font-bold rounded-xl shadow-[0_0_25px_rgba(34,211,238,0.3)] flex items-center gap-2 group hover:scale-105 transition-all hover:bg-cyan-400"
            >
              Start Free Scan
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="#features"
              className="px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl hover:bg-white/10 transition-all text-center"
            >
              Explore Academy
            </a>
          </motion.div>
        </div>

        {/* Right side interactive mockup */}
        <div className="lg:col-span-6 relative flex items-center justify-center w-full">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-full bg-[#0a0f1d]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                System Status: Active
              </div>
            </div>

            {/* Inner Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center">
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-800" />
                    <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray="251.2" strokeDashoffset="37.6" className="text-cyan-400" />
                  </svg>
                  <span className="absolute text-2xl font-bold font-mono text-white">85</span>
                </div>
                <span className="mt-3 text-xs font-semibold text-slate-300">Cyber Health Score</span>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col justify-between">
                <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Threat Triage Feed
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-1.5 rounded bg-red-500/10 border border-red-500/10">
                    <span className="text-[10px] text-red-400 font-mono">Brute-Force Shielded</span>
                    <span className="text-[9px] text-slate-500">1m ago</span>
                  </div>
                  <div className="flex items-center justify-between p-1.5 rounded bg-yellow-500/10 border border-yellow-500/10">
                    <span className="text-[10px] text-yellow-400 font-mono">Unverified Auth API Block</span>
                    <span className="text-[9px] text-slate-500">8m ago</span>
                  </div>
                  <div className="flex items-center justify-between p-1.5 rounded bg-cyan-500/10 border border-cyan-500/10">
                    <span className="text-[10px] text-cyan-400 font-mono">SSL Port 443 Handshake</span>
                    <span className="text-[9px] text-slate-500">12m ago</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 bg-gradient-to-r from-cyan-950/40 to-purple-950/40 border border-white/10 rounded-xl p-4 flex items-center justify-between">
                <div className="flex gap-3 items-center">
                  <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center border border-white/10">
                    <Terminal className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">SecOps Intelligence</div>
                    <div className="text-[10px] text-slate-400">Scan parameters clean. No active malware hooks.</div>
                  </div>
                </div>
                <button 
                  onClick={onGetStarted}
                  className="px-3 py-1.5 bg-white text-black text-[10px] font-bold rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Verify
                </button>
              </div>
            </div>

            {/* Scanning Laser Line Simulation */}
            <div className="absolute left-0 right-0 top-1/3 h-[1px] bg-cyan-400/30 animate-pulse shadow-[0_0_12px_rgba(34,211,238,0.5)] pointer-events-none" />
          </motion.div>

          {/* Floating badge */}
          <div className="absolute -bottom-4 -right-4 w-44 bg-[#111625] border border-white/10 rounded-xl p-3 shadow-xl pointer-events-none">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-bold mb-1">
              API Sandbox Latency
            </span>
            <div className="flex items-end gap-1 h-6">
              <div className="flex-1 bg-cyan-500/30 h-2 rounded-sm" />
              <div className="flex-1 bg-cyan-500/50 h-4 rounded-sm" />
              <div className="flex-1 bg-cyan-500/20 h-1.5 rounded-sm" />
              <div className="flex-1 bg-cyan-500 h-5 rounded-sm" />
              <div className="flex-1 bg-cyan-400/80 h-3 rounded-sm" />
            </div>
            <span className="text-[10px] font-mono text-cyan-400 mt-1 block">
              SECURE: 12ms
            </span>
          </div>
        </div>
      </section>

      {/* Client Badges Section */}
      <section className="border-y border-white/5 py-10 bg-white/[0.01] relative z-10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
          <span className="text-slate-600 text-xs font-bold uppercase tracking-[0.2em] text-center md:text-left">
            Securing the next-gen startup infrastructure
          </span>
          <div className="flex flex-wrap justify-center gap-10 opacity-30 grayscale contrast-150">
            <span className="text-white font-bold tracking-tighter text-xl italic font-display">STRIPE</span>
            <span className="text-white font-bold tracking-tight text-xl font-display">LINEAR</span>
            <span className="text-white font-bold tracking-tight text-xl font-display">NOTION</span>
            <span className="text-white font-bold tracking-tight text-xl uppercase font-display">VERCEL</span>
          </div>
        </div>
      </section>

      {/* Feature Cards Section */}
      <section id="features" className="py-20 px-6 md:px-12 max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 font-display">
            A Complete Cyber Defense Ecosystem
          </h2>
          <p className="text-slate-400 text-sm md:text-base">
            No partial shields. Our platform consolidates essential defensive protocols, education roadmaps, and incident control rooms into a unified dark UI.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-[#0a0f1d]/40 border border-white/5 rounded-2xl p-6 hover:border-cyan-500/20 hover:bg-[#0a0f1d]/75 transition-all group duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-5 border border-white/10 group-hover:border-cyan-400/25 transition-colors">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                {f.title}
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                {f.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Live Statistics Panel */}
      <section id="stats" className="py-16 border-t border-white/5 bg-white/[0.01] relative z-10">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={i} className="text-center p-4">
                <div className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 font-mono mb-2">
                  {s.value}
                </div>
                <div className="text-sm font-bold text-white font-display uppercase tracking-wider mb-1">
                  {s.label}
                </div>
                <div className="text-xs text-slate-500">
                  {s.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-white mb-2 font-display">
            Trusted by Security Professionals
          </h2>
          <p className="text-slate-400 text-xs md:text-sm">
            Read how global analysts leverage our platform for lightning-fast training and prompt response synthesis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
            <MessageSquare className="absolute right-6 top-6 w-10 h-10 text-white/5" />
            <div className="flex gap-1 text-cyan-400 mb-4">
              <span className="text-lg">★</span><span className="text-lg">★</span><span className="text-lg">★</span><span className="text-lg">★</span><span className="text-lg">★</span>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed italic mb-4">
              "CyberGuardian X is the first security platform we've seen that actually turns AI from a marketing buzzword into active utility. The incident generator alone has halved our compliance writing overhead."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-cyan-400 text-xs">
                MC
              </div>
              <div>
                <div className="text-xs font-bold text-white">Marcus Vance</div>
                <div className="text-[10px] text-slate-500">Principal SecOps Architect, CloudScale Inc.</div>
              </div>
            </div>
          </div>

          <div className="bg-[#0a0f1d]/60 border border-white/5 rounded-2xl p-6 relative">
            <MessageSquare className="absolute right-6 top-6 w-10 h-10 text-white/5" />
            <div className="flex gap-1 text-cyan-400 mb-4">
              <span className="text-lg">★</span><span className="text-lg">★</span><span className="text-lg">★</span><span className="text-lg">★</span><span className="text-lg">★</span>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed italic mb-4">
              "The learning academy is incredible. We use the custom modules to train our junior SOC analysts on network security. Combined with the sandboxed password and file parsers, it's our ultimate hub."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-purple-400 text-xs">
                SL
              </div>
              <div>
                <div className="text-xs font-bold text-white">Sarah Jenkins</div>
                <div className="text-[10px] text-slate-500">Director of Cybersecurity, FinGuard Global</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-20 px-6 md:px-12 max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-2 font-display">
            Frequently Answered FAQ
          </h2>
          <p className="text-slate-400 text-xs">
            Quick breakdowns of critical capabilities and requirements.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((f, idx) => (
            <div 
              key={idx} 
              className="border border-white/5 rounded-xl bg-[#0a0f1d]/30 overflow-hidden transition-all duration-300"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-white/[0.02] transition-colors"
              >
                <span className="font-bold text-white text-sm md:text-base font-display">
                  {f.q}
                </span>
                <HelpCircle className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${activeFaq === idx ? 'rotate-180 text-cyan-400' : ''}`} />
              </button>
              {activeFaq === idx && (
                <div className="px-6 pb-6 pt-1 text-slate-400 text-xs leading-relaxed border-t border-white/5 bg-black/10">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-black relative z-10 text-center px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold text-white font-display">
              CyberGuardian <span className="text-cyan-400">X</span>
            </span>
          </div>

          <div className="flex gap-8 text-xs text-slate-500">
            <span className="hover:text-slate-300 cursor-pointer">Security Standards</span>
            <span className="hover:text-slate-300 cursor-pointer">API Agreement</span>
            <span className="hover:text-slate-300 cursor-pointer">NIST Conformance</span>
          </div>

          <div className="text-xs text-slate-600 font-mono">
            &copy; 2026 CyberGuardian X Inc. Cloud Sandbox Console.
          </div>
        </div>
      </footer>
    </div>
  );
};
