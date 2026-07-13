import React, { useState } from "react";
import { motion } from "motion/react";
import { Shield, Mail, Lock, User, AlertCircle, CheckCircle, Key, KeyRound, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface LoginProps {
  onBackToLanding?: () => void;
  onSuccess?: () => void;
  onBack?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onBackToLanding, onSuccess, onBack }) => {
  const { login, registerOTP, verifyOTP, googleSignIn, resetPassword, completePasswordReset } = useAuth();
  
  // View states: "login" | "signup" | "otp_verify" | "forgot" | "reset_confirm"
  const [viewState, setViewState] = useState<"login" | "signup" | "otp_verify" | "forgot" | "reset_confirm">("login");
  
  // Registration and verification form fields
  const [fullName, setFullName] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [otpCode, setOtpCode] = useState<string>("");
  
  // Forgot password reset fields
  const [resetCode, setResetCode] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>("");
  
  // Status and feedback states
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [simulatedOTP, setSimulatedOTP] = useState<string | null>(null);

  const handleBack = () => {
    if (onBackToLanding) onBackToLanding();
    else if (onBack) onBack();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !password) {
      setError("Please specify both email and password.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      setSuccess("Authentication granted. Launching security console...");
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1200);
      }
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please verify your password key.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!fullName || !username || !email || !password || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await registerOTP(fullName, username, email, password);
      if (res.success) {
        setSimulatedOTP(res.otp || null);
        setSuccess("A 6-digit cryptographic verification key has been generated.");
        setViewState("otp_verify");
      } else {
        setError(res.error || "Failed to initiate registration.");
      }
    } catch (err: any) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!otpCode || otpCode.length !== 6) {
      setError("Please enter a valid 6-digit verification OTP.");
      return;
    }

    setLoading(true);
    try {
      await verifyOTP(email, otpCode);
      setSuccess("OTP Verified. Establishing secure user database node...");
      setSimulatedOTP(null);
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1200);
      }
    } catch (err: any) {
      setError(err.message || "Invalid OTP code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(email);
      if (res.success) {
        setSimulatedOTP(res.otp || null);
        setSuccess("Password reset token dispatched to email address.");
        setViewState("reset_confirm");
      }
    } catch (err: any) {
      setError(err.message || "Failed to initiate password reset.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!resetCode || !newPassword || !confirmNewPassword) {
      setError("All fields are required.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await completePasswordReset(email, resetCode, newPassword);
      setSuccess("Your password was successfully updated. You can now login.");
      setSimulatedOTP(null);
      setTimeout(() => {
        setViewState("login");
        setPassword("");
        setError(null);
        setSuccess(null);
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Reset failed. Please verify your OTP key.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      // Simulate Google account federated SSO
      await googleSignIn("Ahmad Malik", "ahmadmalikqqq380@gmail.com", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80");
      setSuccess("Google Federated SSO authorized. Initializing dashboard...");
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1200);
      }
    } catch (err: any) {
      setError("Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#02040a] text-slate-100 flex flex-col items-center justify-center font-sans relative px-4 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Glass Panel */}
      <motion.div 
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-[#0a0f1d]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative"
      >
        <button 
          onClick={handleBack}
          className="absolute left-6 top-6 text-xs text-slate-500 hover:text-slate-200 transition-colors"
        >
          &larr; Back to Portal
        </button>

        <div className="flex flex-col items-center mt-6 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/25">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-display">
            {viewState === "login" && "Access Console"}
            {viewState === "signup" && "Establish Node"}
            {viewState === "otp_verify" && "Verify Gateway"}
            {viewState === "forgot" && "Recover Key"}
            {viewState === "reset_confirm" && "Commit New Key"}
          </h2>
          <p className="text-xs text-slate-400 text-center mt-1">
            {viewState === "login" && "Input authenticated credentials to join CyberGuardian X."}
            {viewState === "signup" && "Initiate a secure database account to begin vulnerability tracking."}
            {viewState === "otp_verify" && "A 6-digit cryptographic key was generated."}
            {viewState === "forgot" && "Reset your system security credentials safely."}
            {viewState === "reset_confirm" && "Validate reset code and select a robust passphrase."}
          </p>
        </div>

        {/* Simulated OTP Notification Banner (extremely helpful for developers and user testing) */}
        {simulatedOTP && (
          <div className="mb-4 p-3 bg-cyan-500/15 border border-cyan-500/30 rounded-xl text-xs text-cyan-300 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>[Demo Mail Gateway] Secure OTP Generated</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Your 6-digit cryptographic OTP verification code is:{" "}
              <strong className="text-white font-mono text-sm tracking-wider bg-black/40 px-2 py-0.5 rounded border border-white/5">{simulatedOTP}</strong>
            </p>
          </div>
        )}

        {/* Feedback alerts */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* LOGIN VIEW */}
        {viewState === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Email Identity
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="email" 
                  required
                  placeholder="ahmadmalikqqq380@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Password Key
                </label>
                <button 
                  type="button"
                  onClick={() => { setViewState("forgot"); setError(null); setSuccess(null); }}
                  className="text-[10px] text-cyan-400 hover:underline"
                >
                  Forgot Key?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="password" 
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-bold rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.25)] hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all flex justify-center items-center gap-2 text-sm disabled:opacity-50 mt-2"
            >
              {loading ? "Establishing session..." : "Establish Secure Session"}
            </button>

            <div className="relative my-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/5" />
              </div>
              <span className="relative bg-[#0a0f1d] px-3 text-[10px] uppercase font-bold text-slate-500 tracking-widest">
                Or federated SSO
              </span>
            </div>

            <button 
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium rounded-xl text-xs transition-all flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 15.01.5 12 .5 7.37.5 3.4 3.14 1.47 7.02l3.87 3C6.27 7.23 8.93 5.04 12 5.04z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.84-.08-1.64-.21-2.42H12v4.58h6.46c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.88 3.39-8.27z" />
                <path fill="#FBBC05" d="M5.34 14.54c-.24-.72-.37-1.49-.37-2.29s.13-1.57.37-2.29L1.47 7.02C.53 8.98 0 11.18 0 12.5s.53 3.52 1.47 5.48l3.87-3.44z" />
                <path fill="#34A853" d="M12 23.5c3.24 0 5.97-1.08 7.96-2.91l-3.66-2.84c-1.01.68-2.31 1.09-4.3 1.09-3.07 0-5.73-2.19-6.66-4.98l-3.87 3C3.4 20.86 7.37 23.5 12 23.5z" />
              </svg>
              Verify with Google Account
            </button>

            <button 
              type="button"
              onClick={() => { setViewState("signup"); setError(null); setSuccess(null); }}
              className="w-full text-center text-xs text-slate-400 hover:text-white block mt-4"
            >
              Need defensive credentials? Create Account
            </button>
          </form>
        )}

        {/* SIGN UP VIEW */}
        {viewState === "signup" && (
          <form onSubmit={handleSignUpSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="text" 
                  required
                  placeholder="Ahmad Malik"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="text" 
                  required
                  placeholder="ahmad_malik_99"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="email" 
                  required
                  placeholder="name@organization.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="password" 
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="password" 
                  required
                  placeholder="••••••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.25)] hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all flex justify-center items-center gap-2 text-sm disabled:opacity-50 mt-4"
            >
              {loading ? "Generating OTP..." : "Generate Verification OTP"}
            </button>

            <button 
              type="button" 
              onClick={() => { setViewState("login"); setError(null); setSuccess(null); }}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-300 block mt-2"
            >
              Already registered? Sign In
            </button>
          </form>
        )}

        {/* OTP VERIFICATION VIEW */}
        {viewState === "otp_verify" && (
          <form onSubmit={handleOTPVerifySubmit} className="space-y-6">
            <div className="text-center space-y-2">
              <Key className="w-10 h-10 text-cyan-400 mx-auto animate-bounce" />
              <p className="text-xs text-slate-400">
                Enter the 6-digit cryptographic token transmitted to <strong className="text-slate-200">{email}</strong>.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5 text-center">
                One-Time Verification Code
              </label>
              <input 
                type="text" 
                required
                maxLength={6}
                placeholder="0 0 0 0 0 0"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-4 text-center font-mono text-2xl tracking-widest text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.25)] transition-all text-sm disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Activate Account"}
            </button>

            <button 
              type="button" 
              onClick={() => { setViewState("signup"); setError(null); setSuccess(null); }}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-300 block mt-2"
            >
              &larr; Return to Sign Up Form
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD REQUEST VIEW */}
        {viewState === "forgot" && (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="email" 
                  required
                  placeholder="name@organization.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.25)] transition-all flex justify-center items-center gap-2 text-sm disabled:opacity-50"
            >
              {loading ? "Transmitting..." : "Generate Reset Key"}
            </button>

            <button 
              type="button" 
              onClick={() => { setViewState("login"); setError(null); setSuccess(null); }}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-300 block mt-2"
            >
              Return to Login
            </button>
          </form>
        )}

        {/* RESET CONFIRMATION VIEW */}
        {viewState === "reset_confirm" && (
          <form onSubmit={handleResetPasswordConfirm} className="space-y-4">
            <div className="text-center space-y-1">
              <KeyRound className="w-10 h-10 text-cyan-400 mx-auto animate-pulse" />
              <p className="text-xs text-slate-400">
                Validate reset code and commit your new credentials.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                6-Digit Reset Key
              </label>
              <input 
                type="text" 
                required
                maxLength={6}
                placeholder="000000"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value.replace(/[^0-9]/g, ""))}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 text-center font-mono text-lg text-white focus:outline-none focus:border-cyan-400 transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                New Passphrase Key
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="password" 
                  required
                  placeholder="••••••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Confirm Passphrase Key
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input 
                  type="password" 
                  required
                  placeholder="••••••••••••"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-bold rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.25)] transition-all text-sm disabled:opacity-50"
            >
              {loading ? "Updating key..." : "Update Password Key"}
            </button>

            <button 
              type="button" 
              onClick={() => { setViewState("forgot"); setError(null); setSuccess(null); }}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-300 block mt-2"
            >
              &larr; Resend Reset Key
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
