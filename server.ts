import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import QRCode from "qrcode";
import { createServer as createViteServer } from "vite";
import { Student, GeneratedCard, IDStatus, PrintStatus, Role } from "./src/types";

const app = express();
const server = http.createServer(app);
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

// Middleware to parse large JSON payloads (specifically for profile photos and signatures in base64)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Ensure upload folders & database.json exist conceptually
function initDatabase() {
  const salt = "id_system_salt_2026";
  const defaultAdminPassword = "admin123";
  const defaultAdminHash = crypto.pbkdf2Sync(defaultAdminPassword, salt, 1000, 64, "sha512").toString("hex");

  // Elegant default principal signature in SVG format (base64)
  const defaultPrincipalSignature = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="60" viewBox="0 0 150 60"><path d="M 10 35 C 30 10, 40 40, 50 20 C 65 -5, 75 55, 90 30 C 110 5, 120 45, 140 25" fill="none" stroke="%230284c7" stroke-width="2.5" stroke-linecap="round"/><text x="15" y="55" font-family="Brush Script MT, cursive, sans-serif" font-size="14" fill="%230369a1" font-weight="bold">Principal Office</text></svg>`;

  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      admins: [
        {
          id: "admin-1",
          username: "admin",
          passwordHash: defaultAdminHash,
        }
      ],
      students: [
        {
          id: "std-1",
          usn: "RVN26CS001",
          fullName: "Sarah Connor",
          department: "Computer Science & Engineering",
          role: "student",
          email: "sarah.connor@edu.in",
          phone: "+91 9876543210",
          photoPath: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
          studentSignaturePath: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="60" viewBox="0 0 150 60"><path d="M 15 35 C 35 15, 45, 45, 65 30 C 75 15, 95 50, 115 25 C 125 15, 135 30, 140 25" fill="none" stroke="%231e3a8a" stroke-width="2" stroke-linecap="round"/></svg>`,
          qrPath: "",
          status: "Approved",
          createdAt: new Date().toISOString(),
          address: "#12, 1st Cross, Vidyaranyapuram, Mysuru - 570008",
        },
        {
          id: "std-2",
          usn: "RVN26CS002",
          fullName: "Dr. Robert Vance",
          department: "Mechanical Engineering",
          role: "faculty",
          email: "robert.vance@edu.in",
          phone: "+91 9876543211",
          photoPath: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
          studentSignaturePath: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="60" viewBox="0 0 150 60"><path d="M 20 40 C 30 20, 50 15, 60 35 C 70 50, 90 20, 110 30 C 120 35, 130 15, 135 25" fill="none" stroke="%231e3a8a" stroke-width="2" stroke-linecap="round"/></svg>`,
          qrPath: "",
          status: "Pending",
          createdAt: new Date().toISOString(),
          address: "#452, 3rd Stage, 4th Block, Gokulam, Mysuru - 570002",
        }
      ],
      generatedCards: [
        {
          id: "card-1",
          studentId: "std-1",
          pdfPath: null,
          printStatus: "Printed",
          generatedAt: new Date().toISOString(),
        }
      ],
      logs: [
        {
          id: "log-1",
          description: "System initialized with offline SQLite mock database.",
          timestamp: new Date().toISOString(),
          type: "success",
        },
        {
          id: "log-2",
          description: "Default Administrator created (username: admin)",
          timestamp: new Date().toISOString(),
          type: "info",
        }
      ],
      principalSignature: defaultPrincipalSignature
    };

    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf8");
    console.log("Database initialized successfully at:", DB_FILE);
  }
}

// Read database helper
function readDB() {
  try {
    initDatabase();
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database.json", err);
    return { admins: [], students: [], generatedCards: [], logs: [], principalSignature: "" };
  }
}

// Write database helper
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing database.json", err);
  }
}

// Add logs helper
function addLog(description: string, type: "success" | "info" | "warning" | "danger" = "info") {
  const db = readDB();
  db.logs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    description,
    timestamp: new Date().toISOString(),
    type
  });
  // Keep logs list lean (max 50 logs)
  if (db.logs.length > 50) {
    db.logs = db.logs.slice(0, 50);
  }
  writeDB(db);
}

// Trigger initial build check
initDatabase();

// Helper to retrieve the actual browser origin to support external phone camera verification link access
function getPublicOrigin(req: express.Request): string {
  // We want the URL to be the public shared preview URL (ais-pre-) so it's accessible externally on mobile phones
  const getCleanUrl = (rawUrl: string): string => {
    if (!rawUrl) return "";
    let clean = rawUrl.trim();
    if (clean.endsWith("/")) {
      clean = clean.slice(0, -1);
    }
    // Convert ais-dev- to ais-pre- for public mobile-scannable redirection support
    if (clean.includes("ais-dev-")) {
      clean = clean.replace("ais-dev-", "ais-pre-");
    }
    return clean;
  };

  // 1. check APP_URL environment variable as highest priority fallback
  if (process.env.APP_URL && process.env.APP_URL.startsWith("http")) {
    return getCleanUrl(process.env.APP_URL);
  }

  // 2. Dynamically transmitted real origin from the client-side fetch interceptor
  const clientOrigin = req.get("x-client-origin");
  if (clientOrigin && clientOrigin.startsWith("http")) {
    if (!clientOrigin.includes("localhost:") && !clientOrigin.includes("127.0.0.1")) {
      return getCleanUrl(clientOrigin);
    }
  }

  const referer = req.get("referer");
  if (referer) {
    try {
      const urlObj = new URL(referer);
      if (
        urlObj.origin && 
        !urlObj.origin.includes("localhost:") && 
        !urlObj.origin.includes("127.0.0.1") &&
        !urlObj.origin.includes("ai.studio") &&
        !urlObj.origin.includes("google.com")
      ) {
        return getCleanUrl(urlObj.origin);
      }
    } catch (e) {
      // ignore
    }
  }

  const origin = req.get("origin");
  if (
    origin && 
    !origin.includes("localhost:") && 
    !origin.includes("127.0.0.1") &&
    !origin.includes("ai.studio") &&
    !origin.includes("google.com")
  ) {
    return getCleanUrl(origin);
  }

  const proto = req.get("x-forwarded-proto") || req.protocol;
  const host = req.get("x-forwarded-host") || req.get("host") || "localhost:3000";
  const finalProto = proto.split(',')[0].trim();
  const finalHost = host.split(',')[0].trim();
  const fallback = `${finalProto}://${finalHost}`;
  return getCleanUrl(fallback);
}

// Helper to ensure a student's QR code is valid and points to the currently active host/domain dynamically
async function ensureStudentQRPath(student: Student, req: express.Request, db: any): Promise<boolean> {
  const activeOrigin = getPublicOrigin(req);
  const expectedVerifyUrl = `${activeOrigin}/verify/${student.usn}`;

  // If qrPath doesn't exist, is too short (corrupt), or has outdated URL target, regenerate it cleanly
  if (!student.qrPath || student.qrPath.length < 500 || student.qrTargetUrl !== expectedVerifyUrl) {
    try {
      const url = await QRCode.toDataURL(expectedVerifyUrl, { margin: 1, scale: 6, errorCorrectionLevel: "H" });
      if (url) {
        student.qrPath = url;
        student.qrTargetUrl = expectedVerifyUrl;

        // Propagate back to the master list inside db object
        const dbStd = db.students.find((s: Student) => s.id === student.id);
        if (dbStd) {
          dbStd.qrPath = url;
          dbStd.qrTargetUrl = expectedVerifyUrl;
        }
        return true;
      }
    } catch (err) {
      console.error(`Failed to generate dynamic QR for ${student.usn}`, err);
    }
  }
  return false;
}

// Pre-fill QR codes for existing students upon active startup if not generated (with absolute fallback)
async function generateStartupQRs() {
  const startDB = readDB();
  let dbNeedsUpdate = false;
  
  // Default session active development URL fallback (mapped to public shared pre-release URL region)
  const fallbackOrigin = "https://ais-pre-vtrhwyyivydpghyw4ud3oy-416595534503.asia-southeast1.run.app";

  for (const student of startDB.students) {
    const expectedVerifyUrl = `${fallbackOrigin}/verify/${student.usn}`;

    if (!student.qrPath || student.qrPath.length < 500 || student.qrTargetUrl !== expectedVerifyUrl) {
      try {
        const url = await QRCode.toDataURL(expectedVerifyUrl, { margin: 1, scale: 6, errorCorrectionLevel: "H" });
        if (url) {
          student.qrPath = url;
          student.qrTargetUrl = expectedVerifyUrl;
          dbNeedsUpdate = true;
          console.log(`Generated/Updated startup direct URL QR for ${student.fullName} (${student.usn})`);
        }
      } catch (e) {
        console.error("Failed to generate startup fallback QR", e);
      }
    }
  }
  if (dbNeedsUpdate) {
    writeDB(startDB);
  }
}
generateStartupQRs().catch(console.error);


// --- API ROUTES ---

// 1. Auth Endpoint: Admin Login
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  const db = readDB();
  const salt = "id_system_salt_2026";
  const passwordHash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");

  const admin = db.admins.find((a: any) => a.username.toLowerCase() === username.toLowerCase() && a.passwordHash === passwordHash);

  if (admin) {
    addLog(`Administrator "${username}" logged in successfully`, "info");
    return res.json({
      success: true,
      token: `session-${admin.id}-${Date.now()}`,
      username: admin.username
    });
  } else {
    addLog(`Failed login attempt for user "${username}"`, "warning");
    return res.status(401).json({ error: "Invalid username or password" });
  }
});

// 2. Stats Endpoint
app.get("/api/stats", (req, res) => {
  const db = readDB();
  const students = db.students || [];
  const cards = db.generatedCards || [];
  
  const totalIDs = students.length;
  const pending = students.filter((s: Student) => s.status === "Pending").length;
  const approved = students.filter((s: Student) => s.status === "Approved").length;

  // Let's count printed today
  const todayStr = new Date().toISOString().split("T")[0];
  const printedToday = cards.filter((c: GeneratedCard) => {
    return c.printStatus === "Printed" && c.generatedAt.startsWith(todayStr);
  }).length;

  res.json({
    totalIDs,
    pending,
    approved,
    printedToday,
    recentActivity: db.logs || []
  });
});

// 3. Get Student Listing with Filters and Search
app.get("/api/students", async (req, res) => {
  const db = readDB();
  let studentsList = db.students || [];

  let dbNeedsUpdate = false;
  for (const student of studentsList) {
    const updated = await ensureStudentQRPath(student, req, db);
    if (updated) {
      dbNeedsUpdate = true;
    }
  }

  if (dbNeedsUpdate) {
    writeDB(db);
  }

  const { search, department, status, role } = req.query;

  if (search) {
    const q = (search as string).toLowerCase();
    studentsList = studentsList.filter((s: Student) => 
      s.fullName.toLowerCase().includes(q) || 
      s.usn.toLowerCase().includes(q) || 
      s.email.toLowerCase().includes(q) ||
      s.phone.includes(q)
    );
  }

  if (department) {
    studentsList = studentsList.filter((s: Student) => s.department === department);
  }

  if (status) {
    studentsList = studentsList.filter((s: Student) => s.status === status);
  }

  if (role) {
    studentsList = studentsList.filter((s: Student) => s.role === role);
  }

  res.json(studentsList);
});

// 4. Get Single Student
app.get("/api/students/:id", async (req, res) => {
  const db = readDB();
  const student = db.students.find((s: Student) => s.id === req.params.id || s.usn === req.params.id);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  const updated = await ensureStudentQRPath(student, req, db);
  if (updated) {
    writeDB(db);
  }

  res.json(student);
});

// Helper: Auto-generates unique USN (University Serial Number) with collision avoidance
function generateUSN(role: Role, existingStudents: Student[] = []): string {
  const prefix = role === "student" ? "RVN26CS" : role === "faculty" ? "RVN26FC" : "RVN26ST";
  let tries = 0;
  while (tries < 1000) {
    const randomNum = Math.floor(100 + Math.random() * 900); // 3-digit
    const candidate = `${prefix}${randomNum}`;
    const collision = existingStudents.some((s: Student) => s.usn.toLowerCase() === candidate.toLowerCase());
    if (!collision) return candidate;
    tries++;
  }
  return `${prefix}${Date.now().toString().slice(-4)}`;
}

// 5. Create Student
app.post("/api/students", async (req, res) => {
  const { fullName, department, role, email, phone, photoPath, studentSignaturePath, status, bloodGroup, guardianName, relationType, address } = req.body;

  if (!fullName || !department || !role || !email) {
    return res.status(400).json({ error: "Full Name, Department, Role, and Email are required fields" });
  }

  const db = readDB();
  const usn = generateUSN(role, db.students);

  // Set default placeholder base64 images if they didn't upload specific ones
  const defaultPhoto = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 21v-2a4 4 0 0 1 10 0v2"/></svg>');
  const defaultSignature = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="60" viewBox="0 0 150 60"><path d="M 15 35 C 35 15, 65, 45, 120 25" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/><text x="15" y="55" font-family="monospace" font-size="10" fill="#64748b">Verified signature</text></svg>');

  const finalPhoto = photoPath || defaultPhoto;
  const finalSignature = studentSignaturePath || defaultSignature;

  // We generate a QR code pointing to the live verification route dynamic to request protocol and host!
  const activeOrigin = getPublicOrigin(req);
  const qrVerificationUrl = `${activeOrigin}/verify/${usn}`;
  let qrCodeBase64 = "";
  try {
    qrCodeBase64 = await QRCode.toDataURL(qrVerificationUrl, { margin: 1, scale: 6, errorCorrectionLevel: "H" });
  } catch (err) {
    console.error("Error generating QR code", err);
  }

  const newStudent: Student = {
    id: `std-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    usn,
    fullName,
    department,
    role,
    email,
    phone: phone || "",
    photoPath: finalPhoto,
    studentSignaturePath: finalSignature,
    qrPath: qrCodeBase64,
    qrTargetUrl: qrVerificationUrl,
    status: status || "Pending",
    createdAt: new Date().toISOString(),
    bloodGroup: bloodGroup || "",
    guardianName: guardianName || "",
    relationType: relationType || "S/O",
    address: address || ""
  };

  db.students.push(newStudent);
  writeDB(db);

  addLog(`Added new record: ${role.toUpperCase()} "${fullName}" (${usn})`, "success");
  res.json(newStudent);
});

// 6. Edit Student
app.put("/api/students/:id", async (req, res) => {
  const { fullName, department, role, email, phone, photoPath, studentSignaturePath, status, bloodGroup, guardianName, relationType, address } = req.body;
  const db = readDB();
  const studentIndex = db.students.findIndex((s: Student) => s.id === req.params.id);

  if (studentIndex === -1) {
    return res.status(404).json({ error: "Student not found" });
  }

  const existingStudent = db.students[studentIndex];

  // Re-generate QR if role/usn/name/department changes conceptually
  const activeOrigin = getPublicOrigin(req);
  const finalUsn = existingStudent.usn;
  const finalName = fullName !== undefined ? fullName : existingStudent.fullName;
  const finalRole = role !== undefined ? role : existingStudent.role;
  const finalDept = department !== undefined ? department : existingStudent.department;
  const qrVerificationUrl = `${activeOrigin}/verify/${finalUsn}`;
  
  let qrCodeBase64 = existingStudent.qrPath;
  if (!qrCodeBase64 || existingStudent.qrTargetUrl !== qrVerificationUrl) {
    try {
      qrCodeBase64 = await QRCode.toDataURL(qrVerificationUrl, { margin: 1, scale: 6, errorCorrectionLevel: "H" });
    } catch (e) {
      console.error(e);
    }
  }

  db.students[studentIndex] = {
    ...existingStudent,
    fullName: finalName,
    department: finalDept,
    role: finalRole,
    email: email !== undefined ? email : existingStudent.email,
    phone: phone !== undefined ? phone : existingStudent.phone,
    photoPath: photoPath !== undefined ? photoPath : existingStudent.photoPath,
    studentSignaturePath: studentSignaturePath !== undefined ? studentSignaturePath : existingStudent.studentSignaturePath,
    status: status !== undefined ? status : existingStudent.status,
    qrPath: qrCodeBase64,
    qrTargetUrl: qrVerificationUrl,
    bloodGroup: bloodGroup !== undefined ? bloodGroup : existingStudent.bloodGroup,
    guardianName: guardianName !== undefined ? guardianName : existingStudent.guardianName,
    relationType: relationType !== undefined ? relationType : existingStudent.relationType,
    address: address !== undefined ? address : existingStudent.address
  };

  writeDB(db);
  addLog(`Updated info for "${db.students[studentIndex].fullName}" (${existingStudent.usn})`, "info");
  res.json(db.students[studentIndex]);
});

// 7. Bulk CSV Upload & Import
app.post("/api/students/bulk", async (req, res) => {
  const { students: importedList } = req.body;
  if (!Array.isArray(importedList) || importedList.length === 0) {
    return res.status(400).json({ error: "No student records provided" });
  }

  const db = readDB();
  const addedRecords: Student[] = [];

  const defaultPhoto = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 21v-2a4 4 0 0 1 10 0v2"/></svg>');
  const defaultSignature = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="60" viewBox="0 0 150 60"><path d="M 15 35 C 35 15, 65, 45, 120 25" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/><text x="15" y="55" font-family="monospace" font-size="10" fill="#64748b">Verified signature</text></svg>');

  const validItems = importedList.filter(item => item && item.fullName && item.department);

  // Synchronously pre-calculate USN codes to completely avoid parallel race conditions
  const generatedUsnsInBatch = new Set<string>();
  const itemsWithUsn = validItems.map((item, index) => {
    const role: Role = (item.role || "student").toLowerCase() as Role;
    let usn = "";
    const prefix = role === "student" ? "RVN26CS" : role === "faculty" ? "RVN26FC" : "RVN26ST";
    let tries = 0;
    while (tries < 1000) {
      const randomNum = Math.floor(100 + Math.random() * 900); // 3-digit
      const candidate = `${prefix}${randomNum}`;
      const hasCollision = db.students.some((s: Student) => s.usn.toLowerCase() === candidate.toLowerCase()) || 
                          generatedUsnsInBatch.has(candidate.toLowerCase());
      if (!hasCollision) {
        usn = candidate;
        generatedUsnsInBatch.add(candidate.toLowerCase());
        break;
      }
      tries++;
    }
    if (!usn) {
      usn = `${prefix}${Date.now().toString().slice(-4)}${index}`;
      generatedUsnsInBatch.add(usn.toLowerCase());
    }
    return { item, usn, role, index };
  });

  const promises = itemsWithUsn.map(async ({ item, usn, role, index }) => {
    const activeOrigin = getPublicOrigin(req);
    const qrVerificationUrl = `${activeOrigin}/verify/${usn}`;
    let qrCodeBase64 = "";
    
    try {
      // Use scale 6 for high density, sharp QR encoding with high error correction
      qrCodeBase64 = await QRCode.toDataURL(qrVerificationUrl, { margin: 1, scale: 6, errorCorrectionLevel: "H" });
    } catch (e) {
      console.error("Error generating QR code in bulk", e);
    }

    // Capture custom photo/signature parameters if present in the post body
    const picValue = item.photoPath || item.photo || item.pic || item.image || item.avatar || "";
    const sigValue = item.studentSignaturePath || item.studentSignature || item.signature || item.sig || item.sign || "";

    const bloodGroupValue = item.bloodGroup || item.blood_group || item.bloodgroup || "";
    const guardianValue = item.guardianName || item.guardian || item.fatherName || item.parent || "";
    const relationValue = item.relationType || item.relation || (role === "student" ? "S/O" : "");
    const addressValue = item.address || item.permanentAddress || item.addr || "";

    const newStudent: Student = {
      id: `std-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 5)}`,
      usn,
      fullName: item.fullName,
      department: item.department,
      role,
      email: item.email || `${item.fullName.toLowerCase().replace(/\s+/g, ".")}@edu.in`,
      phone: item.phone || "",
      photoPath: picValue || defaultPhoto,
      studentSignaturePath: sigValue || defaultSignature,
      qrPath: qrCodeBase64,
      qrTargetUrl: qrVerificationUrl,
      status: "Approved",
      createdAt: new Date().toISOString(),
      bloodGroup: bloodGroupValue,
      guardianName: guardianValue,
      relationType: relationValue,
      address: addressValue
    };

    return newStudent;
  });

  const resolvedStudents = await Promise.all(promises);

  for (const student of resolvedStudents) {
    db.students.push(student);
    addedRecords.push(student);
  }

  // Pre-insert the audit log entry directly in memory to save a disk write cycle!
  db.logs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    description: `Successfully bulk imported ${addedRecords.length} records via CSV`,
    timestamp: new Date().toISOString(),
    type: "success"
  });
  if (db.logs.length > 50) {
    db.logs = db.logs.slice(0, 50);
  }

  // Write database once to disk
  writeDB(db);

  res.json({ success: true, count: addedRecords.length, records: addedRecords });
});

// 8. Delete Student
app.delete("/api/students/:id", (req, res) => {
  const db = readDB();
  const student = db.students.find((s: Student) => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  db.students = db.students.filter((s: Student) => s.id !== req.params.id);
  // Also clean up associated cards
  db.generatedCards = db.generatedCards.filter((c: GeneratedCard) => c.studentId !== req.params.id);

  writeDB(db);
  addLog(`Deleted record for "${student.fullName}" (${student.usn})`, "danger");
  res.json({ success: true });
});

// 9. Bulk Delete Students
app.post("/api/students/bulk-delete", (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: "No profile IDs provided for deletion" });
  }

  const db = readDB();
  const previousCount = db.students.length;
  
  db.students = db.students.filter((s: Student) => !ids.includes(s.id));
  db.generatedCards = db.generatedCards.filter((c: GeneratedCard) => !ids.includes(c.studentId));
  
  const deletedCount = previousCount - db.students.length;
  writeDB(db);

  addLog(`Bulk deleted ${deletedCount} student records`, "danger");
  res.json({ success: true, count: deletedCount });
});

// 10. Generate ID Card API (Fetch principal sig, make record, return)
app.post("/api/students/:id/generate", (req, res) => {
  const db = readDB();
  const student = db.students.find((s: Student) => s.id === req.params.id);

  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  // Check if already has generated card record
  let card = db.generatedCards.find((c: GeneratedCard) => c.studentId === student.id);

  if (!card) {
    card = {
      id: `card-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      studentId: student.id,
      pdfPath: null,
      printStatus: "Not Printed",
      generatedAt: new Date().toISOString()
    };
    db.generatedCards.push(card);
  } else {
    card.generatedAt = new Date().toISOString();
  }

  // Update student status to approved when card is generated
  student.status = "Approved";

  writeDB(db);
  addLog(`Generated official ID Card for "${student.fullName}" (${student.usn})`, "success");

  res.json({
    success: true,
    student,
    card,
    principalSignature: db.principalSignature
  });
});

// 11. Mark Printed API
app.post("/api/cards/:id/print", (req, res) => {
  const db = readDB();
  let card = db.generatedCards.find((c: GeneratedCard) => c.id === req.params.id || c.studentId === req.params.id);

  if (!card) {
    const student = db.students.find((s: Student) => s.id === req.params.id || s.usn === req.params.id);
    if (!student) {
      return res.status(404).json({ error: "ID Card layout details and matching profile not found" });
    }
    card = {
      id: `card-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      studentId: student.id,
      pdfPath: null,
      printStatus: "Printed",
      generatedAt: new Date().toISOString()
    };
    db.generatedCards.push(card);
    student.status = "Approved";
  } else {
    card.printStatus = "Printed";
  }

  writeDB(db);

  const student = db.students.find((s: Student) => s.id === card.studentId);
  const studentName = student ? student.fullName : "Unknown Student";
  addLog(`Successfully printed ID Card for "${studentName}"`, "success");

  res.json({ success: true, card });
});

// 12. Verification scan API (Open and returned directly)
app.get("/api/verify/:usn", (req, res) => {
  const db = readDB();
  const student = db.students.find((s: Student) => s.usn.toLowerCase() === req.params.usn.toLowerCase());

  if (!student) {
    return res.json({
      isValid: false,
      student: null,
      message: "This ID Card QR code is invalid and does not belong to any active profile in our records."
    });
  }

  const isApproved = student.status === "Approved";
  res.json({
    isValid: isApproved,
    student,
    message: isApproved 
      ? "ACCESS GRANTED: Verified permanent smart ID card."
      : `ACCESS RESTRICTED: The profile is currently flagged as '${student.status}'.`
  });
});

// 13. Update Principal Signature
app.post("/api/admin/principal-signature", (req, res) => {
  const { signature } = req.body;
  if (!signature) {
    return res.status(400).json({ error: "Signature data required" });
  }

  const db = readDB();
  db.principalSignature = signature;
  writeDB(db);

  addLog("Updated primary educational principal signature model", "info");
  res.json({ success: true, principalSignature: signature });
});

// 14. Get Principal Signature
app.get("/api/admin/principal-signature", (req, res) => {
  const db = readDB();
  res.json({ principalSignature: db.principalSignature || "" });
});


// --- SERVE CLIENT SPA FRONTEND IN BOTH DEV AND PRODUCTION ---

async function startServer() {
  // Vite dev server integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: {
          server: server
        }
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files server mounted from /dist.");
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart ID Management Service successfully active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
