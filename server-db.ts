import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const DB_DIR = path.join(process.cwd(), "db");
const DB_FILE = path.join(DB_DIR, "database.json");

// Define interfaces for collections
export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  lastLogin: string;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  username: string;
  email: string;
  avatar: string;
  role: "user" | "admin";
  createdAt: string;
  lastLogin: string;
  cyberHealthScore: number;
  totalReportsGenerated: number;
  totalScans: number;
  totalAIChats: number;
  badges: string[];
  completedLessons: string[];
  healthScoreHistory: { date: string; score: number }[];
}

export interface HistoryRecord {
  id: string;
  userId: string;
  featureName: string;
  userInput: string;
  aiResponse: string;
  result: string;
  date: string;
  time: string;
  status: string; // e.g. "Safe", "Suspicious", "Dangerous", "Completed"
  metadata?: any;
}

export interface Bookmark {
  id: string;
  userId: string;
  title: string;
  url: string;
  category: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface DatabaseSchema {
  users: User[];
  profiles: UserProfile[];
  history: HistoryRecord[];
  bookmarks: Bookmark[];
  notifications: Notification[];
  otps: { [email: string]: { code: string; expiresAt: number; fullName: string; username: string; passwordHash: string } };
}

// Initial default db state
const initialDb: DatabaseSchema = {
  users: [],
  profiles: [],
  history: [],
  bookmarks: [],
  notifications: [],
  otps: {}
};

// Ensure database directory and file exist
function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
  }
}

// Read database from file
function readDb(): DatabaseSchema {
  initDb();
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to read database file:", error);
    return initialDb;
  }
}

// Write database to file
function writeDb(data: DatabaseSchema) {
  initDb();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Failed to write database file:", error);
  }
}

// Secret for JWT
const JWT_SECRET = process.env.JWT_SECRET || "cyberguardian_x_secret_key_2026";

export const Database = {
  // --- User Operations ---
  async registerOTP(fullName: string, username: string, email: string, pass: string): Promise<string> {
    const db = readDb();
    
    // Check if user already exists
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error("Email address already registered");
    }

    const usernameExisting = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (usernameExisting) {
      throw new Error("Username already taken");
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const passwordHash = await bcrypt.hash(pass, 10);
    
    // Set OTP expiration (15 minutes)
    const expiresAt = Date.now() + 15 * 60 * 1000;

    db.otps[email.toLowerCase()] = {
      code: otpCode,
      expiresAt,
      fullName,
      username,
      passwordHash
    };

    writeDb(db);
    console.log(`[OTP SENT] Code for ${email} is: ${otpCode}`);
    return otpCode;
  },

  async verifyOTP(email: string, code: string): Promise<{ token: string; user: UserProfile }> {
    const db = readDb();
    const emailKey = email.toLowerCase();
    const pending = db.otps[emailKey];

    if (!pending) {
      throw new Error("No pending registration found for this email");
    }

    if (pending.code !== code) {
      throw new Error("Invalid verification OTP code");
    }

    if (Date.now() > pending.expiresAt) {
      delete db.otps[emailKey];
      writeDb(db);
      throw new Error("OTP code has expired. Please register again.");
    }

    // Create User
    const userId = "usr_" + Math.random().toString(36).substring(2, 11);
    const dateStr = new Date().toISOString().split("T")[0];
    
    const newUser: User = {
      id: userId,
      fullName: pending.fullName,
      username: pending.username,
      email: emailKey,
      passwordHash: pending.passwordHash,
      createdAt: dateStr,
      lastLogin: dateStr
    };

    // Create User Profile
    const newProfile: UserProfile = {
      userId,
      fullName: pending.fullName,
      username: pending.username,
      email: emailKey,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80`,
      role: "user",
      createdAt: dateStr,
      lastLogin: dateStr,
      cyberHealthScore: 75, // default
      totalReportsGenerated: 0,
      totalScans: 0,
      totalAIChats: 0,
      badges: ["First Access", "Verified Agent"],
      completedLessons: [],
      healthScoreHistory: [{ date: dateStr, score: 75 }]
    };

    db.users.push(newUser);
    db.profiles.push(newProfile);
    
    // Add default welcome notification
    db.notifications.push({
      id: "not_" + Math.random().toString(36).substring(2, 11),
      userId,
      message: `Welcome to CyberGuardian X, ${pending.fullName}! Your secure agent account is active.`,
      read: false,
      createdAt: new Date().toISOString()
    });

    // Remove pending OTP
    delete db.otps[emailKey];
    writeDb(db);

    const token = jwt.sign({ userId, email: emailKey, role: "user" }, JWT_SECRET, { expiresIn: "30d" });
    return { token, user: newProfile };
  },

  async login(email: string, pass: string): Promise<{ token: string; user: UserProfile }> {
    const db = readDb();
    const emailKey = email.toLowerCase();
    
    const user = db.users.find(u => u.email.toLowerCase() === emailKey);
    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(pass, user.passwordHash);
    if (!isMatch) {
      throw new Error("Invalid email or password");
    }

    // Update last login
    const dateStr = new Date().toISOString().split("T")[0];
    user.lastLogin = dateStr;

    const profileIndex = db.profiles.findIndex(p => p.userId === user.id);
    if (profileIndex >= 0) {
      db.profiles[profileIndex].lastLogin = dateStr;
    } else {
      // Create profile fallback if missing
      const fallbackProfile: UserProfile = {
        userId: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80`,
        role: "user",
        createdAt: user.createdAt,
        lastLogin: dateStr,
        cyberHealthScore: 75,
        totalReportsGenerated: 0,
        totalScans: 0,
        totalAIChats: 0,
        badges: ["First Access"],
        completedLessons: [],
        healthScoreHistory: [{ date: user.createdAt, score: 75 }]
      };
      db.profiles.push(fallbackProfile);
    }

    writeDb(db);

    const profile = db.profiles.find(p => p.userId === user.id)!;
    const token = jwt.sign({ userId: user.id, email: emailKey, role: profile.role }, JWT_SECRET, { expiresIn: "30d" });
    
    return { token, user: profile };
  },

  async googleSignIn(fullName: string, email: string, avatar?: string): Promise<{ token: string; user: UserProfile }> {
    const db = readDb();
    const emailKey = email.toLowerCase();
    const dateStr = new Date().toISOString().split("T")[0];

    let user = db.users.find(u => u.email.toLowerCase() === emailKey);
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const userId = "usr_" + Math.random().toString(36).substring(2, 11);
      const username = emailKey.split("@")[0].replace(/[^a-zA-Z0-9]/g, "_") + "_" + Math.floor(Math.random() * 100);
      
      user = {
        id: userId,
        fullName,
        username,
        email: emailKey,
        passwordHash: "", // Google accounts don't use passwords
        createdAt: dateStr,
        lastLogin: dateStr
      };
      
      db.users.push(user);

      const newProfile: UserProfile = {
        userId,
        fullName,
        username,
        email: emailKey,
        avatar: avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80`,
        role: "user",
        createdAt: dateStr,
        lastLogin: dateStr,
        cyberHealthScore: 75,
        totalReportsGenerated: 0,
        totalScans: 0,
        totalAIChats: 0,
        badges: ["Google Federated", "Verified Agent"],
        completedLessons: [],
        healthScoreHistory: [{ date: dateStr, score: 75 }]
      };

      db.profiles.push(newProfile);

      db.notifications.push({
        id: "not_" + Math.random().toString(36).substring(2, 11),
        userId,
        message: `Welcome to CyberGuardian X, ${fullName}! Your account has been registered via Google.`,
        read: false,
        createdAt: new Date().toISOString()
      });
    } else {
      user.lastLogin = dateStr;
      const profileIndex = db.profiles.findIndex(p => p.userId === user.id);
      if (profileIndex >= 0) {
        db.profiles[profileIndex].lastLogin = dateStr;
        if (avatar) db.profiles[profileIndex].avatar = avatar;
      }
    }

    writeDb(db);

    const profile = db.profiles.find(p => p.userId === user!.id)!;
    const token = jwt.sign({ userId: user!.id, email: emailKey, role: profile.role }, JWT_SECRET, { expiresIn: "30d" });

    return { token, user: profile };
  },

  async resetPassword(email: string): Promise<string> {
    const db = readDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      throw new Error("No user registered with this email address");
    }

    // Generate simulated reset token (or temporary password)
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    // In a real database we would store this reset token. For demo, we store it in OTPS with key reset:email
    const expiresAt = Date.now() + 15 * 60 * 1000;
    
    db.otps[`reset:${email.toLowerCase()}`] = {
      code: resetCode,
      expiresAt,
      fullName: user.fullName,
      username: user.username,
      passwordHash: ""
    };

    writeDb(db);
    console.log(`[RESET SENT] Reset token for ${email} is: ${resetCode}`);
    return resetCode;
  },

  async completePasswordReset(email: string, code: string, newPass: string): Promise<boolean> {
    const db = readDb();
    const resetKey = `reset:${email.toLowerCase()}`;
    const pending = db.otps[resetKey];

    if (!pending) {
      throw new Error("No password reset requested or session expired");
    }

    if (pending.code !== code) {
      throw new Error("Invalid password reset token");
    }

    if (Date.now() > pending.expiresAt) {
      delete db.otps[resetKey];
      writeDb(db);
      throw new Error("Password reset token has expired");
    }

    // Update password
    const userIndex = db.users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    if (userIndex < 0) {
      throw new Error("User not found");
    }

    const hashed = await bcrypt.hash(newPass, 10);
    db.users[userIndex].passwordHash = hashed;

    // Send a notification
    db.notifications.push({
      id: "not_" + Math.random().toString(36).substring(2, 11),
      userId: db.users[userIndex].id,
      message: "Your password was successfully reset. If this was not you, lock your credentials immediately.",
      read: false,
      createdAt: new Date().toISOString()
    });

    delete db.otps[resetKey];
    writeDb(db);
    return true;
  },

  // --- Profile Operations ---
  getProfile(userId: string): UserProfile {
    const db = readDb();
    const profile = db.profiles.find(p => p.userId === userId);
    if (!profile) {
      throw new Error("Profile not found");
    }
    return profile;
  },

  updateProfile(userId: string, updates: Partial<UserProfile>): UserProfile {
    const db = readDb();
    const profileIndex = db.profiles.findIndex(p => p.userId === userId);
    if (profileIndex < 0) {
      throw new Error("Profile not found");
    }

    const updatedProfile = { ...db.profiles[profileIndex], ...updates };
    db.profiles[profileIndex] = updatedProfile;

    // Also sync User name/username if changed
    if (updates.fullName || updates.username) {
      const userIndex = db.users.findIndex(u => u.id === userId);
      if (userIndex >= 0) {
        if (updates.fullName) db.users[userIndex].fullName = updates.fullName;
        if (updates.username) db.users[userIndex].username = updates.username;
      }
    }

    writeDb(db);
    return updatedProfile;
  },

  incrementProfileStat(userId: string, stat: "totalReportsGenerated" | "totalScans" | "totalAIChats", value: number = 1) {
    const db = readDb();
    const profileIndex = db.profiles.findIndex(p => p.userId === userId);
    if (profileIndex >= 0) {
      db.profiles[profileIndex][stat] = (db.profiles[profileIndex][stat] || 0) + value;
      writeDb(db);
    }
  },

  updateCyberHealthScore(userId: string, score: number, vulnerabilities?: string[]) {
    const db = readDb();
    const profileIndex = db.profiles.findIndex(p => p.userId === userId);
    if (profileIndex >= 0) {
      db.profiles[profileIndex].cyberHealthScore = score;
      const history = db.profiles[profileIndex].healthScoreHistory || [];
      const todayStr = new Date().toISOString().split("T")[0];
      
      const existingToday = history.findIndex(h => h.date === todayStr);
      if (existingToday >= 0) {
        history[existingToday].score = score;
      } else {
        history.push({ date: todayStr, score });
      }
      db.profiles[profileIndex].healthScoreHistory = history;

      // Badges
      if (score >= 90 && !db.profiles[profileIndex].badges.includes("Immune Shield")) {
        db.profiles[profileIndex].badges.push("Immune Shield");
      }

      writeDb(db);
    }
  },

  addCompletedLesson(userId: string, lessonId: string) {
    const db = readDb();
    const profileIndex = db.profiles.findIndex(p => p.userId === userId);
    if (profileIndex >= 0) {
      const completed = db.profiles[profileIndex].completedLessons || [];
      if (!completed.includes(lessonId)) {
        completed.push(lessonId);
        db.profiles[profileIndex].completedLessons = completed;
        
        if (completed.length >= 3 && !db.profiles[profileIndex].badges.includes("Elite Academic")) {
          db.profiles[profileIndex].badges.push("Elite Academic");
        }

        writeDb(db);
      }
    }
  },

  // --- History Records ---
  addHistoryRecord(userId: string, record: Omit<HistoryRecord, "id" | "userId" | "date" | "time">): HistoryRecord {
    const db = readDb();
    const now = new Date();
    const date = now.toISOString().split("T")[0];
    const time = now.toTimeString().split(" ")[0].substring(0, 5); // HH:MM

    const newRecord: HistoryRecord = {
      id: "his_" + Math.random().toString(36).substring(2, 11),
      userId,
      ...record,
      date,
      time
    };

    db.history.push(newRecord);

    // Update stats automatically based on action/featureName
    const isScan = ["URL Scanner", "Password Security", "Email Analyzer", "File Hash Scanner"].includes(record.featureName);
    const isChat = ["AI Assistant"].includes(record.featureName);
    const isReport = ["Incident Report", "Cyber Health Assessment"].includes(record.featureName);

    const profileIndex = db.profiles.findIndex(p => p.userId === userId);
    if (profileIndex >= 0) {
      if (isScan) db.profiles[profileIndex].totalScans += 1;
      if (isChat) db.profiles[profileIndex].totalAIChats += 1;
      if (isReport) db.profiles[profileIndex].totalReportsGenerated += 1;
    }

    writeDb(db);
    return newRecord;
  },

  getHistory(userId: string): HistoryRecord[] {
    const db = readDb();
    return db.history.filter(h => h.userId === userId).sort((a,b) => b.id.localeCompare(a.id));
  },

  deleteHistoryRecord(userId: string, recordId: string): boolean {
    const db = readDb();
    const lengthBefore = db.history.length;
    db.history = db.history.filter(h => !(h.id === recordId && h.userId === userId));
    writeDb(db);
    return db.history.length < lengthBefore;
  },

  clearHistory(userId: string): boolean {
    const db = readDb();
    db.history = db.history.filter(h => h.userId !== userId);
    writeDb(db);
    return true;
  },

  // --- Bookmarks ---
  addBookmark(userId: string, title: string, url: string, category: string): Bookmark {
    const db = readDb();
    const newBookmark: Bookmark = {
      id: "bmk_" + Math.random().toString(36).substring(2, 11),
      userId,
      title,
      url,
      category,
      createdAt: new Date().toISOString()
    };
    db.bookmarks.push(newBookmark);
    writeDb(db);
    return newBookmark;
  },

  getBookmarks(userId: string): Bookmark[] {
    const db = readDb();
    return db.bookmarks.filter(b => b.userId === userId);
  },

  deleteBookmark(userId: string, bookmarkId: string): boolean {
    const db = readDb();
    const lengthBefore = db.bookmarks.length;
    db.bookmarks = db.bookmarks.filter(b => !(b.id === bookmarkId && b.userId === userId));
    writeDb(db);
    return db.bookmarks.length < lengthBefore;
  },

  // --- Notifications ---
  getNotifications(userId: string): Notification[] {
    const db = readDb();
    return db.notifications.filter(n => n.userId === userId).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  },

  addNotification(userId: string, message: string): Notification {
    const db = readDb();
    const newNot: Notification = {
      id: "not_" + Math.random().toString(36).substring(2, 11),
      userId,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.push(newNot);
    writeDb(db);
    return newNot;
  },

  markNotificationsRead(userId: string): boolean {
    const db = readDb();
    db.notifications = db.notifications.map(n => n.userId === userId ? { ...n, read: true } : n);
    writeDb(db);
    return true;
  }
};

// Middleware to authenticate JWT
export function authMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access denied. Token missing." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid session or token expired." });
  }
}
