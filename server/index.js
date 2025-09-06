import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuid } from "uuid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use("/static", express.static(path.join(__dirname, "..", "data")));

app.get("/api/attachments", async (_req, res) => {
  const data = await readJSON(ATTACH);
  res.json(data);
});

const DATA_DIR = path.join(__dirname, "..", "data");
const COMMENTS = path.join(DATA_DIR, "comments.json");
const USERS = path.join(DATA_DIR, "users.json");
const ATTACH = path.join(DATA_DIR, "attachments.json");

function readJSON(p) {
  return fs.readJSON(p);
}
function writeJSON(p, data) {
  return fs.writeJSON(p, data, { spaces: 2 });
}

app.get("/api/comments", async (_req, res) => {
  const data = await readJSON(COMMENTS);
  res.json(data);
});

app.post("/api/comments", async (req, res) => {
  const { comment } = req.body;
  if (!comment?.id) return res.status(400).json({ error: "Invalid payload" });
  const data = await readJSON(COMMENTS);
  data.comments[comment.id] = comment;
  data.metadata.totalComments = Object.keys(data.comments).length;
  data.metadata.lastUpdated = new Date().toISOString();
  await writeJSON(COMMENTS, data);
  res.json({ ok: true, comment });
});

app.patch("/api/comments/:id", async (req, res) => {
  const { id } = req.params;
  const { patch } = req.body;
  const data = await readJSON(COMMENTS);
  if (!data.comments[id]) return res.status(404).json({ error: "Not found" });
  data.comments[id] = { ...data.comments[id], ...patch };
  data.metadata.lastUpdated = new Date().toISOString();
  await writeJSON(COMMENTS, data);
  res.json({ ok: true, comment: data.comments[id] });
});

app.delete("/api/comments/:id", async (req, res) => {
  const { id } = req.params;
  const data = await readJSON(COMMENTS);
  if (!data.comments[id]) return res.status(404).json({ error: "Not found" });
  delete data.comments[id];
  data.metadata.totalComments = Object.keys(data.comments).length;
  data.metadata.lastUpdated = new Date().toISOString();
  await writeJSON(COMMENTS, data);
  res.json({ ok: true });
});

app.get("/api/users", async (_req, res) => {
  const data = await readJSON(USERS);
  res.json(data);
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const isImage = file.mimetype.startsWith("image/");
    const dest = path.join(
      DATA_DIR,
      "uploads",
      isImage ? "images" : "documents"
    );
    fs.ensureDirSync(dest);
    cb(null, dest);
  },
  filename: function (_req, file, cb) {
    const ext = path.extname(file.originalname) || "";
    cb(null, `${uuid()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

app.post("/api/upload", upload.array("files", 5), async (req, res) => {
  const files = req.files || [];
  const attPath = path.join(DATA_DIR, "attachments.json");
  const attachments = await readJSON(attPath);
  const created = [];
  for (const f of files) {
    const id = uuid();
    const isImage = f.mimetype.startsWith("image/");
    attachments.attachments[id] = {
      id,
      filename: path.basename(f.path),
      originalName: f.originalname,
      path: `uploads/${isImage ? "images" : "documents"}/${path.basename(
        f.path
      )}`,
      type: f.mimetype,
      size: f.size,
      uploadedBy: req.body?.userId || "user_001",
      uploadedAt: new Date().toISOString(),
      metadata: isImage ? { width: null, height: null, thumbnail: null } : {},
    };
    created.push(attachments.attachments[id]);
  }
  await writeJSON(attPath, attachments);
  res.json({ ok: true, attachments: created });
});

const NOTIFY = path.join(DATA_DIR, "notifications.json");

app.get("/api/notifications", async (req, res) => {
  const data = await readJSON(NOTIFY).catch(() => ({ notifications: [] }));
  res.json(data);
});

app.post("/api/notifications", async (req, res) => {
  const { notifications } = await readJSON(NOTIFY).catch(() => ({
    notifications: [],
  }));
  const payload = Array.isArray(req.body?.notifications)
    ? req.body.notifications
    : [];
  const next = [...payload, ...notifications];
  await fs.writeJSON(NOTIFY, { notifications: next }, { spaces: 2 });
  res.json({ ok: true, count: payload.length });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`API listening on http://localhost:${PORT}`)
);
