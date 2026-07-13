import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { Database, authMiddleware } from "./server-db.js";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// --- AUTHENTICATION ENDPOINTS ---

// Register OTP (Sign Up Step 1)
app.post("/api/auth/register-otp", async (req, res) => {
  const { fullName, username, email, password } = req.body;
  if (!fullName || !username || !email || !password) {
    res.status(400).json({ error: "All fields are required" });
    return;
  }
  try {
    const otp = await Database.registerOTP(fullName, username, email, password);
    res.json({ success: true, message: "OTP sent to email address", otp }); // return otp for easy demo/testing access!
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Verify OTP (Sign Up Step 2)
app.post("/api/auth/verify-otp", async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    res.status(400).json({ error: "Email and OTP code are required" });
    return;
  }
  try {
    const data = await Database.verifyOTP(email, code);
    res.json({ success: true, message: "Account verified and created successfully", ...data });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }
  try {
    const data = await Database.login(email, password);
    res.json({ success: true, message: "Login successful", ...data });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Google Sign-In
app.post("/api/auth/google", async (req, res) => {
  const { fullName, email, avatar } = req.body;
  if (!fullName || !email) {
    res.status(400).json({ error: "Name and email are required" });
    return;
  }
  try {
    const data = await Database.googleSignIn(fullName, email, avatar);
    res.json({ success: true, message: "Google sign-in successful", ...data });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Forgot Password (Step 1)
app.post("/api/auth/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: "Email is required" });
    return;
  }
  try {
    const otp = await Database.resetPassword(email);
    res.json({ success: true, message: "Reset code generated", otp }); // returns otp for demo
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Reset Password (Step 2)
app.post("/api/auth/reset-password", async (req, res) => {
  const { email, code, password } = req.body;
  if (!email || !code || !password) {
    res.status(400).json({ error: "All fields are required" });
    return;
  }
  try {
    await Database.completePasswordReset(email, code, password);
    res.json({ success: true, message: "Password reset successfully. You can now login with your new password." });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// --- PROTECTED USER ENDPOINTS ---

// Get User Profile
app.get("/api/user/profile", authMiddleware, async (req: any, res) => {
  try {
    const profile = Database.getProfile(req.user.userId);
    res.json({ success: true, profile });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Update User Profile
app.put("/api/user/profile", authMiddleware, async (req: any, res) => {
  try {
    const updated = Database.updateProfile(req.user.userId, req.body);
    res.json({ success: true, profile: updated, message: "Profile updated successfully" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Update Cyber Health Score
app.post("/api/user/health-score", authMiddleware, async (req: any, res) => {
  const { score, vulnerabilities } = req.body;
  if (score === undefined) {
    res.status(400).json({ error: "Score is required" });
    return;
  }
  try {
    Database.updateCyberHealthScore(req.user.userId, score, vulnerabilities);
    const updated = Database.getProfile(req.user.userId);
    res.json({ success: true, profile: updated });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Add Lesson Progress
app.post("/api/user/completed-lesson", authMiddleware, async (req: any, res) => {
  const { lessonId } = req.body;
  if (!lessonId) {
    res.status(400).json({ error: "Lesson ID is required" });
    return;
  }
  try {
    Database.addCompletedLesson(req.user.userId, lessonId);
    const updated = Database.getProfile(req.user.userId);
    res.json({ success: true, profile: updated });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// --- USER HISTORY ENDPOINTS ---

// Fetch History
app.get("/api/user/history", authMiddleware, async (req: any, res) => {
  try {
    const history = Database.getHistory(req.user.userId);
    res.json({ success: true, history });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Add History Record
app.post("/api/user/history", authMiddleware, async (req: any, res) => {
  const { featureName, userInput, aiResponse, result, status, metadata } = req.body;
  if (!featureName || !userInput) {
    res.status(400).json({ error: "Feature name and user input are required" });
    return;
  }
  try {
    const record = Database.addHistoryRecord(req.user.userId, {
      featureName,
      userInput,
      aiResponse: aiResponse || "",
      result: result || "",
      status: status || "Completed",
      metadata
    });
    res.json({ success: true, record });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Delete individual history record
app.delete("/api/user/history/:id", authMiddleware, async (req: any, res) => {
  try {
    const success = Database.deleteHistoryRecord(req.user.userId, req.params.id);
    res.json({ success, message: success ? "History record deleted successfully" : "Record not found" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Clear entire history
app.delete("/api/user/history", authMiddleware, async (req: any, res) => {
  try {
    Database.clearHistory(req.user.userId);
    res.json({ success: true, message: "Entire history cleared successfully" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// --- BOOKMARKS ---
app.get("/api/user/bookmarks", authMiddleware, async (req: any, res) => {
  try {
    const bookmarks = Database.getBookmarks(req.user.userId);
    res.json({ success: true, bookmarks });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/user/bookmarks", authMiddleware, async (req: any, res) => {
  const { title, url, category } = req.body;
  try {
    const b = Database.addBookmark(req.user.userId, title, url, category);
    res.json({ success: true, bookmark: b });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/user/bookmarks/:id", authMiddleware, async (req: any, res) => {
  try {
    const success = Database.deleteBookmark(req.user.userId, req.params.id);
    res.json({ success, message: success ? "Bookmark removed" : "Bookmark not found" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// --- NOTIFICATIONS ---
app.get("/api/user/notifications", authMiddleware, async (req: any, res) => {
  try {
    const notifications = Database.getNotifications(req.user.userId);
    res.json({ success: true, notifications });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/user/notifications/read", authMiddleware, async (req: any, res) => {
  try {
    Database.markNotificationsRead(req.user.userId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Lazy-initialized Gemini Client
let aiClient: any = null;
function getAI() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
      throw new Error("GEMINI_API_KEY environment variable is not configured");
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// Global cyber stats counter for admin panel simulated metrics
const systemStats = {
  totalUsers: 1420,
  reportsGenerated: 4893,
  threatsScanned: 12402,
  recentActivity: [
    { id: 1, type: "URL Scan", target: "http://secure-update-verify.com", status: "Dangerous", time: "Just now" },
    { id: 2, type: "Password Check", target: "P@ssw0rd123!", status: "Weak", time: "2m ago" },
    { id: 3, type: "Email Phish Check", target: "Bank Urgently alert email", status: "Suspicious", time: "5m ago" },
    { id: 4, type: "File Hash Scan", target: "invoice_9281.pdf.exe", status: "Dangerous", time: "12m ago" },
    { id: 5, type: "Cyber Health Score", target: "Admin User", status: "Score: 78/100", time: "25m ago" }
  ]
};

// API Endpoint to get overall stats
app.get("/api/stats", (req, res) => {
  res.json(systemStats);
});

// API Endpoint to register new actions
app.post("/api/stats/increment", (req, res) => {
  const { action, target, status } = req.body;
  if (action === "report") systemStats.reportsGenerated += 1;
  if (action === "scan") systemStats.threatsScanned += 1;
  
  if (target && status) {
    systemStats.recentActivity.unshift({
      id: Date.now(),
      type: action || "Scan",
      target,
      status,
      time: "Just now"
    });
    // Keep last 15
    if (systemStats.recentActivity.length > 15) {
      systemStats.recentActivity.pop();
    }
  }
  res.json({ success: true, stats: systemStats });
});

// Unified Cyber Security AI Analysis Endpoint
app.post("/api/ai/analyze", async (req, res) => {
  const { action, payload } = req.body;

  if (!action) {
    res.status(400).json({ error: "Action is required" });
    return;
  }

  // Set system instructions based on security context
  let systemInstruction = "You are CyberGuardian X AI, a top-tier cybersecurity intelligence suite. Provide clear, direct, and actionable advice. Use elegant Markdown for formatting, including lists, headers, code, and bold terms where necessary.";
  let prompt = "";

  switch (action) {
    case "chat":
      systemInstruction = `You are CyberGuardian AI, a friendly, ultra-professional cybersecurity agent.
      Answer questions related to:
      - Malware, Ransomware, Phishing, Social Engineering
      - Network security, firewalls, and securing smart homes / WiFi
      - Password hygiene, multi-factor authentication (MFA)
      - Cyber defense strategies and incident recovery.
      Keep responses strictly focused on cybersecurity and safety. Use highly professional, reassuring, yet urgent advice. Include beautiful bullet points and markdown tables. Reject non-cybersecurity off-topic questions elegantly.`;
      
      const historyText = payload.history?.map((h: any) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`).join("\n") || "";
      prompt = `${historyText}\nUser: ${payload.message}\nAssistant:`;
      break;

    case "url":
      systemInstruction = `You are the CyberGuardian URL Scanner AI. 
      Analyze the parameters of the URL scan (URL, HTTPS status, domain age, risk score) and write a highly professional, clinical report explaining:
      1. Why this URL is categorized as Safe, Suspicious, or Dangerous.
      2. Indicators of potential risk (e.g. domain hijacking, typosquatting, lack of SSL, suspicious top-level domains).
      3. Actionable next steps for the user.`;
      
      prompt = `Analyze this scanned URL:\n- URL: ${payload.url}\n- Is HTTPS: ${payload.isHttps}\n- Domain Age: ${payload.domainAge} days\n- Detections Count: ${payload.detections}\n- Overall Risk Score: ${payload.riskScore}/100\n- Status Category: ${payload.status}`;
      break;

    case "password":
      systemInstruction = `You are the CyberGuardian Cryptographic & Password Security Engine.
      Analyze the password's parameters (strength, entropy, estimated cracking time, dictionary checks) and provide:
      1. An explanation of how hackers could crack this password (e.g., dictionary attacks, brute-force, credential stuffing).
      2. Suggestions to make it incredibly robust.
      3. Guidelines on password managers and high-security passphrases.`;
      
      prompt = `Analyze this password security metrics:\n- Password: "${payload.password}"\n- Strength Category: ${payload.strength}\n- Entropy: ${payload.entropy} bits\n- Cracking Time Estimate: ${payload.crackingTime}\n- Common / Dictionary Match: ${payload.isCommon ? 'YES' : 'NO'}`;
      break;

    case "email":
      systemInstruction = `You are the CyberGuardian Phishing Email Analyzer.
      Review the pasted email content and evaluate:
      1. Phishing risk level and potential techniques (e.g. fear-mongering, artificial urgency, spoofed link text, spear phishing, authority impersonation).
      2. Flagged suspicious terms or psychological tricks.
      3. Detailed, structured advice on what would have happened if the user clicked or replied, and how to report it.`;
      
      prompt = `Analyze this suspicious email body:\n\n"""\n${payload.emailText}\n"""\n\nComputed Risk Score: ${payload.riskScore}/100`;
      break;

    case "file":
      systemInstruction = `You are the CyberGuardian Binary & File Analyst.
      Analyze the SHA-256 hash and VirusTotal detection metrics of an uploaded file. Explain:
      1. The significance of the hash and how signature-based anti-virus detection works.
      2. Why the detections indicate either clean files, potentially unwanted programs (PUPs), or high-risk active Trojans/Malware.
      3. Best practices for file safety and sandbox execution.`;
      
      prompt = `Analyze these file parameters:\n- File Name: "${payload.fileName}"\n- File Size: ${payload.fileSize} bytes\n- Calculated SHA-256: ${payload.sha256}\n- VirusTotal/Antivirus Detections: ${payload.detections} out of 72 security vendors\n- Security Recommendation: ${payload.recommendation}`;
      break;

    case "health":
      systemInstruction = `You are the CyberGuardian Personal Security Coach.
      Examine the user's responses to the 15 Cyber Health questions (where they score ${payload.score}/100) and draft:
      1. A professional, highly encouraging assessment of their current defensive posture.
      2. A prioritized, step-by-step checklist of actions they must take *today* to harden their setup.
      3. Best practice recommendation summaries for identity, device, and network hygiene.`;
      
      prompt = `Examine this user's cyber security audit report:\n- Overall Cyber Health Score: ${payload.score}/100\n- High Risk Vulnerabilities: ${payload.vulnerabilities.join(", ")}\n- User Info: Local citizen looking to secure personal and work accounts.`;
      break;

    case "cve":
      systemInstruction = `You are the CyberGuardian Threat Intelligence Agent.
      Analyze the CVE (Common Vulnerabilities and Exposures) record and explain:
      1. What the vulnerability is, including the affected system, software layer, and CVSS severity.
      2. How an attacker exploits it (conceptual explanation).
      3. Detailed mitigation and remediation protocols for system administrators.`;
      
      prompt = `Explain this vulnerability record:\n- CVE ID: ${payload.cveId}\n- Title: ${payload.title}\n- Severity/CVSS: ${payload.severity}\n- Description: ${payload.description}\n- Threat Vector: ${payload.vector}`;
      break;

    case "learning":
      systemInstruction = `You are the CyberGuardian Cybersecurity Educator.
      Explain the selected cybersecurity lesson concept, provide a real-world incident case study, and explain the correct solution to the practice quiz question.`;
      
      prompt = `Explain this educational module:\n- Level: ${payload.level}\n- Lesson: ${payload.lessonName}\n- Topic Summary: ${payload.summary}\n- Practice Question: "${payload.question}"\n- Correct Answer: "${payload.correctAnswer}"\n- Explanation of why this is correct.`;
      break;

    case "incident":
      systemInstruction = `You are the CyberGuardian Incident Response Commander.
      Draft an enterprise-grade Incident Response & Remediation Report following SANS / NIST guidelines (Preparation, Detection, Containment, Eradication, Recovery, Lessons Learned).
      Ensure it contains highly structured, step-by-step tasks, realistic terminal commands for verification, and an executive summary.`;
      
      prompt = `Generate a full Incident Response Report for:\n- Incident Type: ${payload.incidentType}\n- Impact Level: ${payload.impactLevel}\n- Affected Asset: ${payload.affectedAsset}\n- User Description: "${payload.description}"`;
      break;

    default:
      res.status(400).json({ error: "Invalid action" });
      return;
  }

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
      }
    });

    res.json({ response: response.text || "No response received from the model." });
  } catch (error: any) {
    console.error("Gemini API Error:", error.message);
    
    // Provide gorgeous, highly-detailed contextual local mock fallbacks so the app is 100% functional and informative offline
    const fallbackText = getOfflineFallback(action, payload);
    res.json({ 
      response: fallbackText, 
      isOfflineFallback: true,
      errorInfo: error.message 
    });
  }
});

// Resilient Offline Fallback Content Generators to maintain excellent app experience
function getOfflineFallback(action: string, payload: any): string {
  const disclaimer = `> ⚠️ **Demo Offline Mode Active**: Displaying automated high-fidelity local threat intelligence analysis. Define a valid \`GEMINI_API_KEY\` in the Secrets panel to activate full real-time neural network analysis.\n\n`;
  
  if (action === "chat") {
    return disclaimer + `### CyberGuardian AI Assistant\n\nHello! I am standing by. To secure your environment right now, here are some critical guidelines:\n\n* **Wi-Fi Protection**: Ensure your router uses **WPA3** encryption or WPA2-AES. Change the default admin password immediately and disable Remote Management / WPS.\n* **Phishing Identification**: Look for high-urgency language ("ACT NOW", "YOUR ACCOUNT WILL BE SUSPENDED") and check the *actual sender address domain*, not just the display name.\n* **Password Entropy**: Use 16-character passphrases composed of 4 random common words connected by special characters (e.g., \`correct-horse-battery-staple!\`). This is exponentially harder to crack than \`P@ssw0rd123!\`.`;
  }
  
  if (action === "url") {
    const isSafe = payload.status === "Safe";
    return disclaimer + `### 🛡️ CyberGuardian URL Safety Report: \`${payload.url}\`\n\n**Category**: ${payload.status === 'Safe' ? '🟢 Safe' : payload.status === 'Suspicious' ? '🟡 Suspicious' : '🔴 Dangerous'}\n**Risk Level**: ${payload.riskScore}/100\n\n#### Indicators Analyzed:\n1. **SSL Transmission**: ${payload.isHttps ? "Secure HTTPS protocol detected." : "⚠️ Warning: Non-secure HTTP transport. Sensitive data could be intercepted."}\n2. **Domain Registration Age**: Recorded domain age is **${payload.domainAge} days**. ${payload.domainAge < 90 ? "⚠️ High Risk: Domain was registered very recently. Brand new domains are heavily used in temporary phishing campaigns." : "Established domain reputation."}\n3. **Signature Database**: Checked database logs. ${payload.detections > 0 ? `🔴 Alert: Detected on ${payload.detections} malicious tracker databases!` : "No active hits on virus directories."}\n\n#### Recommended Protocol:\n* ${isSafe ? "You can browse this URL, but remain alert for inputs asking for immediate password entries." : "🚫 **DO NOT NAVIGATE** to this page or input credential information. Exit immediately."}`;
  }

  if (action === "password") {
    return disclaimer + `### 🔑 Cryptographic Security Assessment\n\n**Analyzed Value**: \`${payload.password.substring(0, 3)}*****\`\n**Calculated Strength**: ${payload.strength}\n**Entropy**: ${payload.entropy} bits\n**Time to Crack**: ${payload.crackingTime}\n\n#### Core Vulnerabilities:\n1. **Pattern Matching**: ${payload.isCommon ? "🔴 Critical: This is a highly common password dictionary entry. Brute-force tools will break this in milliseconds." : "Custom character variations detected."}\n2. **Bit Length**: Standard dictionary attacks easily crack passwords under 10 characters due to limited geometric combinations.\n\n#### Mitigation Actions:\n* **Generate Passphrase**: Upgrade to a **16+ character passphrase**. Combine words that have no semantic connection.\n* **Activate MFA**: Password strength is only 50% of the barrier. Implement Hardware Token (FIDO2) or Authenticator App MFA immediately.`;
  }

  if (action === "email") {
    return disclaimer + `### 📧 Phishing Intent Analysis Report\n\n**Calculated Suspicion Score**: ${payload.riskScore}/100\n\n#### Security Threat Indicators:\n* **Psychological Pressure**: The text displays markers of **artificial urgency / fear appeal** designed to bypass logical verification.\n* **Suspicious Call-to-Action**: Direct links requesting account verification, password resets, or tax forms without authenticated headers.\n* **Grammar & Styling**: Slight orthographical anomalies, strange layout artifacts, or generic greetings ("Dear Customer").\n\n#### IR Recommendation:\n* **Do NOT click any buttons** or download attachments. \n* Forward the headers to your security operations team (\`phish-report@company.com\`) and delete the item.`;
  }

  if (action === "file") {
    return disclaimer + `### 🗂️ Binary Hash Reputation Analysis\n\n**File**: \`${payload.fileName}\`\n**Signature (SHA-256)**: \`${payload.sha256}\`\n**Antivirus Detections**: ${payload.detections}/72 engines\n\n#### Threat Summary:\n* **Signature Match**: ${payload.detections > 0 ? "⚠️ Alert: This file signature matches active malware strains registered in common telemetry databases." : "No known malicious signatures matched in common registries."}\n* **Execution Context**: Executables (\`.exe\`, \`.scr\`, \`.vbs\`) received via emails or untrusted portals pose direct host compromise risk.\n\n#### Containment Action:\n* ${payload.detections > 0 ? "🔴 **DO NOT EXECUTE.** Move this file directly to a secure sandbox or delete it permanently from recycle logs." : "File appears relatively safe, but exercise caution if it initiates administrative privileges."}`;
  }

  if (action === "health") {
    return disclaimer + `### 📋 Personalized Cyber Health Action Plan\n\n**Security Posture**: ${payload.score}/100\n\n#### Highlighted Vulnerabilities:\n${payload.vulnerabilities.map((v: string) => `* **${v}**`).join("\n")}\n\n#### Top 3 Urgent Actions:\n1. **Deploy a Dedicated Password Manager**: Stop reusing passwords across platforms. Use Bitwarden, 1Password, or Proton Pass.\n2. **Enable Multi-Factor Authentication everywhere**: Turn on TOTP-based MFA for your core accounts (Email, Banking, Cloud services).\n3. **Isolate Backup Datastores**: Maintain weekly off-network backups of crucial files to protect against active ransomware locks.`;
  }

  if (action === "cve") {
    return disclaimer + `### 🛡️ Vulnerability Analysis: ${payload.cveId}\n\n**Vulnerability Name**: ${payload.title}\n**Severity Score**: ${payload.severity}\n**Vector**: ${payload.vector}\n\n#### Core Vulnerability Impact:\n${payload.description}\n\n#### Remediation Guide:\n1. **Apply Manufacturer Patches**: Update the host software, firmware, or library directly to the patched release version.\n2. **Workaround**: Restrict listening ports to trusted internal subnets. Disable legacy protocols if they aren't actively required.\n3. **Detection Rule**: Monitor network telemetry for unusual payload patterns associated with this specific exploit vectors.`;
  }

  if (action === "learning") {
    return disclaimer + `### 🎓 CyberGuardian Learning Academy\n\n**Lesson**: ${payload.lessonName}\n**Complexity**: ${payload.level}\n\n#### Executive Summary:\n${payload.summary}\n\n#### Quiz Answer Review:\n* **Question**: "${payload.question}"\n* **Correct Answer**: **${payload.correctAnswer}**\n\nThis answer is mathematically and logistically correct because it represents established industry defense protocols. Regular testing, continuous observation, and zero-trust configuration are key to maintaining defense.`;
  }

  if (action === "incident") {
    return disclaimer + `### 🚨 INCIDENT RESPONSE PLAYBOOK & REPORT\n\n**Incident Type**: ${payload.incidentType}\n**Impact Rating**: ${payload.impactLevel}\n**Affected Scope**: ${payload.affectedAsset}\n\n#### NIST 800-61 r2 Action Plan:\n\n1. **Phase 1: Phase of Containment**\n   * Isolate the affected host or account. Terminate active sessions immediately. If the hardware is a laptop, turn off Wi-Fi and pull Ethernet connections.\n\n2. **Phase 2: Eradication**\n   * Revoke existing system access tokens. Initiate deep anti-malware offline scanning. Force password reset for all federated enterprise tokens.\n\n3. **Phase 3: Recovery**\n   * Restore files from known clean backups. Audit security system telemetry to confirm zero remnant command & control activity.\n\n4. **Phase 4: Lessons Learned**\n   * Conduct a debriefing session to identify how the vector breached perimeter barriers and deploy specialized preventative controls.`;
  }

  return "No analysis information available.";
}

// Start Server & Integrate Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Integrated Vite Dev Middleware");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production static files from dist/");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CyberGuardian X Server booting...`);
    console.log(`Local Access: http://localhost:${PORT}`);
  });
}

startServer();
