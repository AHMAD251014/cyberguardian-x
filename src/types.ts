export interface UserProfile {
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
  status: string;
  metadata?: any;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface URLScanResult {
  url: string;
  isHttps: boolean;
  domainAge: number;
  detections: number;
  riskScore: number;
  status: "Safe" | "Suspicious" | "Dangerous";
  aiExplanation?: string;
  scannedAt: string;
}

export interface PasswordReport {
  password: string;
  strength: "Very Weak" | "Weak" | "Medium" | "Strong" | "Excellent";
  entropy: number;
  crackingTime: string;
  isCommon: boolean;
  suggestions: string[];
  generatedPassword?: string;
  aiExplanation?: string;
}

export interface EmailAnalysisResult {
  emailText: string;
  riskScore: number;
  status: "Clean" | "Suspicious" | "Highly Dangerous";
  flags: {
    urgency: boolean;
    fakeLinks: boolean;
    grammarTricks: boolean;
    socialEngineering: boolean;
    suspiciousSender: boolean;
  };
  aiExplanation?: string;
  scannedAt: string;
}

export interface FileScanResult {
  fileName: string;
  fileSize: number;
  sha256: string;
  detections: number;
  status: "Clean" | "Suspicious" | "Infected";
  recommendation: string;
  aiExplanation?: string;
  scannedAt: string;
}

export interface CVEItem {
  cveId: string;
  title: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  score: number;
  description: string;
  vector: string;
  mitigation: string;
  aiSummary?: string;
}

export interface LearningLesson {
  id: string;
  category: "Network Security" | "Web Security" | "OSINT" | "SOC" | "Cloud Security" | "Malware" | "Digital Forensics";
  level: "Beginner" | "Intermediate" | "Advanced";
  title: string;
  summary: string;
  examples: string[];
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface IncidentReport {
  id: string;
  incidentType: string;
  impactLevel: "Low" | "Medium" | "High" | "Critical";
  affectedAsset: string;
  description: string;
  generatedAt: string;
  aiPlaybook?: string;
}
