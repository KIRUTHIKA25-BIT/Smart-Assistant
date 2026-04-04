import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("academic.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT
  );

  CREATE TABLE IF NOT EXISTS subjects (
    id TEXT PRIMARY KEY,
    userId TEXT,
    name TEXT,
    color TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    userId TEXT,
    subjectId TEXT,
    title TEXT,
    deadline TEXT,
    priority TEXT,
    status TEXT,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(subjectId) REFERENCES subjects(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  
  // Auth
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password } = req.body;
    const id = crypto.randomUUID();
    try {
      db.prepare("INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)").run(id, name, email, password);
      res.json({ id, name, email });
    } catch (err) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT id, name, email FROM users WHERE email = ? AND password = ?").get(email, password) as any;
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Subjects
  app.get("/api/subjects", (req, res) => {
    const userId = req.query.userId as string;
    const subjects = db.prepare("SELECT * FROM subjects WHERE userId = ?").all(userId);
    res.json(subjects);
  });

  app.post("/api/subjects", (req, res) => {
    const { id, userId, name, color } = req.body;
    db.prepare("INSERT INTO subjects (id, userId, name, color) VALUES (?, ?, ?, ?)").run(id, userId, name, color);
    res.json({ success: true });
  });

  app.delete("/api/subjects/:id", (req, res) => {
    const { id } = req.params;
    const userId = req.query.userId as string;
    db.prepare("DELETE FROM tasks WHERE subjectId = ? AND userId = ?").run(id, userId);
    db.prepare("DELETE FROM subjects WHERE id = ? AND userId = ?").run(id, userId);
    res.json({ success: true });
  });

  // Tasks
  app.get("/api/tasks", (req, res) => {
    const userId = req.query.userId as string;
    const tasks = db.prepare("SELECT * FROM tasks WHERE userId = ?").all(userId);
    res.json(tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const { id, userId, subjectId, title, deadline, priority, status } = req.body;
    db.prepare("INSERT INTO tasks (id, userId, subjectId, title, deadline, priority, status) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, userId, subjectId, title, deadline, priority, status);
    res.json({ success: true });
  });

  app.put("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    const { status, userId } = req.body;
    db.prepare("UPDATE tasks SET status = ? WHERE id = ? AND userId = ?").run(status, id, userId);
    res.json({ success: true });
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    const userId = req.query.userId as string;
    db.prepare("DELETE FROM tasks WHERE id = ? AND userId = ?").run(id, userId);
    res.json({ success: true });
  });

  // --- AI Routes ---
  let ai: any = null;
  try {
    ai = new GoogleGenAI({});
  } catch (e) {
    console.warn("⚠️ Warning: Gemini API key not found. AI features will be disabled.");
  }

  app.post("/api/ai/breakdown", async (req, res) => {
    if (!ai) return res.status(500).json({ error: "Gemini API key not configured" });
    try {
      const { title, deadline } = req.body;
      const prompt = `Break down the following academic task into 3 to 5 logical sub-tasks.
Task: ${title}
Overall Deadline: ${deadline}
Ensure the earlier tasks have earlier deadlines before the overall deadline.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                deadline: { type: Type.STRING },
              },
            },
          },
        },
      });

      const subtasks = JSON.parse(response.text || "[]");
      res.json(subtasks);
    } catch (e: any) {
      console.error("AI Breakdown Error:", e.message);
      res.status(500).json({ error: "Failed to generate subtasks" });
    }
  });

  app.post("/api/ai/chat", async (req, res) => {
    if (!ai) return res.status(500).json({ error: "Gemini API key not configured" });
    try {
      const { message, history } = req.body;
      const contents = (history || []).map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      }));
      contents.push({ role: "user", parts: [{ text: message }] });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction: "You are a friendly, encouraging Smart Academic Assistant. You help students understand concepts, review their study plans, and answer academic questions.",
        }
      });
      res.json({ text: response.text });
    } catch(e: any) {
      console.error("AI Chat Error:", e.message);
      res.status(500).json({ error: "Failed to get response" });
    }
  });

  app.post("/api/ai/reminders", async (req, res) => {
    if (!ai) return res.status(500).json({ error: "Gemini API key not configured" });
    try {
      const { tasks } = req.body;
      if (!tasks || tasks.length === 0) {
        return res.json([]);
      }
      const prompt = `Analyze these pending tasks and generate 2 to 3 smart academic reminders.
Tasks: ${JSON.stringify(tasks)}
Generate advice like "You have a high priority task due tomorrow, tackle it first!" or motivational encouragements.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                message: { type: Type.STRING },
                type: { type: Type.STRING, description: "Must be 'urgent', 'suggestion', or 'motivation'" },
              },
            },
          },
        },
      });

      const reminders = JSON.parse(response.text || "[]");
      // Give them unique IDs
      const remindersWithIds = reminders.map((r: any) => ({ ...r, id: crypto.randomUUID() }));
      res.json(remindersWithIds);
    } catch (e: any) {
      console.error("AI Reminders Error:", e.message);
      res.status(500).json({ error: "Failed to generate reminders" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
