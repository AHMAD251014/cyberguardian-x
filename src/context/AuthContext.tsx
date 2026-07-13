import React, { createContext, useContext, useState, useEffect } from "react";
import { UserProfile, HistoryRecord } from "../types";

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  registerOTP: (fullName: string, username: string, email: string, pass: string) => Promise<{ success: boolean; otp?: string; error?: string }>;
  verifyOTP: (email: string, code: string) => Promise<boolean>;
  login: (email: string, pass: string) => Promise<boolean>;
  googleSignIn: (fullName: string, email: string, avatar?: string) => Promise<boolean>;
  logout: () => void;
  resetPassword: (email: string) => Promise<{ success: boolean; otp?: string }>;
  completePasswordReset: (email: string, code: string, pass: string) => Promise<boolean>;
  updateUserScoreHistory: (score: number, vulnerabilities?: string[]) => Promise<void>;
  addCompletedLesson: (lessonId: string) => Promise<void>;
  addBadge: (badgeName: string) => Promise<void>;
  updateAvatar: (avatarUrl: string) => Promise<void>;
  updateRole: (role: "user" | "admin") => Promise<void>;
  
  // History Methods
  getHistory: () => Promise<HistoryRecord[]>;
  addHistoryRecord: (record: { featureName: string; userInput: string; aiResponse?: string; result?: string; status?: string; metadata?: any }) => Promise<HistoryRecord>;
  deleteHistoryRecord: (id: string) => Promise<boolean>;
  clearHistory: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Helper for auth headers
  const getHeaders = () => {
    const token = localStorage.getItem("cyberguardian_token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  };

  // Initialize and load user from server/localStorage
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("cyberguardian_token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/user/profile", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.profile);
        } else {
          // Token is likely invalid or expired
          localStorage.removeItem("cyberguardian_token");
          setUser(null);
        }
      } catch (err) {
        console.error("Failed to fetch user profile:", err);
        // Local storage fallback if offline
        const storedUser = localStorage.getItem("cyberguardian_user_fallback");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const registerOTP = async (fullName: string, username: string, email: string, pass: string) => {
    try {
      const res = await fetch("/api/auth/register-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, username, email, password: pass })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to register OTP");
      }
      return { success: true, otp: data.otp };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const verifyOTP = async (email: string, code: string): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "OTP verification failed");
      }

      localStorage.setItem("cyberguardian_token", data.token);
      setUser(data.user);
      localStorage.setItem("cyberguardian_user_fallback", JSON.stringify(data.user));
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, pass: string): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid credentials");
      }

      localStorage.setItem("cyberguardian_token", data.token);
      setUser(data.user);
      localStorage.setItem("cyberguardian_user_fallback", JSON.stringify(data.user));
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const googleSignIn = async (fullName: string, email: string, avatar?: string): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, avatar })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Google auth failed");
      }

      localStorage.setItem("cyberguardian_token", data.token);
      setUser(data.user);
      localStorage.setItem("cyberguardian_user_fallback", JSON.stringify(data.user));
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("cyberguardian_token");
    localStorage.removeItem("cyberguardian_user_fallback");
  };

  const resetPassword = async (email: string) => {
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to request password reset");
    }
    return { success: true, otp: data.otp };
  };

  const completePasswordReset = async (email: string, code: string, pass: string): Promise<boolean> => {
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code, password: pass })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to reset password");
    }
    return true;
  };

  const updateUserScoreHistory = async (score: number, vulnerabilities?: string[]) => {
    if (!user) return;
    try {
      const res = await fetch("/api/user/health-score", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ score, vulnerabilities })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.profile);
        localStorage.setItem("cyberguardian_user_fallback", JSON.stringify(data.profile));
      }
    } catch (err) {
      console.error("Failed to update health score on server:", err);
    }
  };

  const addCompletedLesson = async (lessonId: string) => {
    if (!user) return;
    try {
      const res = await fetch("/api/user/completed-lesson", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ lessonId })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.profile);
        localStorage.setItem("cyberguardian_user_fallback", JSON.stringify(data.profile));
      }
    } catch (err) {
      console.error("Failed to save lesson progress:", err);
    }
  };

  const addBadge = async (badgeName: string) => {
    if (!user || user.badges.includes(badgeName)) return;
    try {
      const updatedBadges = [...user.badges, badgeName];
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ badges: updatedBadges })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.profile);
        localStorage.setItem("cyberguardian_user_fallback", JSON.stringify(data.profile));
      }
    } catch (err) {
      console.error("Failed to grant badge:", err);
    }
  };

  const updateAvatar = async (avatarUrl: string) => {
    if (!user) return;
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ avatar: avatarUrl })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.profile);
        localStorage.setItem("cyberguardian_user_fallback", JSON.stringify(data.profile));
      }
    } catch (err) {
      console.error("Failed to update avatar:", err);
    }
  };

  const updateRole = async (role: "user" | "admin") => {
    if (!user) return;
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ role })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.profile);
        localStorage.setItem("cyberguardian_user_fallback", JSON.stringify(data.profile));
      }
    } catch (err) {
      console.error("Failed to update role:", err);
    }
  };

  // --- History Records API Integrations ---

  const getHistory = async (): Promise<HistoryRecord[]> => {
    try {
      const res = await fetch("/api/user/history", {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        return data.history;
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
    return [];
  };

  const addHistoryRecord = async (record: { featureName: string; userInput: string; aiResponse?: string; result?: string; status?: string; metadata?: any }): Promise<HistoryRecord> => {
    try {
      const res = await fetch("/api/user/history", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(record)
      });
      if (res.ok) {
        const data = await res.json();
        
        // Refresh profile stats in local user state
        const profRes = await fetch("/api/user/profile", { headers: getHeaders() });
        if (profRes.ok) {
          const profData = await profRes.json();
          setUser(profData.profile);
        }
        
        return data.record;
      }
    } catch (err) {
      console.error("Failed to add history record:", err);
    }
    throw new Error("Could not save action history");
  };

  const deleteHistoryRecord = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/user/history/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      return res.ok;
    } catch (err) {
      console.error("Failed to delete history record:", err);
      return false;
    }
  };

  const clearHistory = async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/user/history", {
        method: "DELETE",
        headers: getHeaders()
      });
      return res.ok;
    } catch (err) {
      console.error("Failed to clear history:", err);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        registerOTP,
        verifyOTP,
        login,
        googleSignIn,
        logout,
        resetPassword,
        completePasswordReset,
        updateUserScoreHistory,
        addCompletedLesson,
        addBadge,
        updateAvatar,
        updateRole,
        
        // History
        getHistory,
        addHistoryRecord,
        deleteHistoryRecord,
        clearHistory
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
