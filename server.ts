import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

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
