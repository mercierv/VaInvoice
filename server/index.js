const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, "../data/db.json");
const DB_EXAMPLE_PATH = path.join(__dirname, "../data/db.example.json");

// First-run setup: create db.json from the example template if missing
if (!fs.existsSync(DB_PATH) && fs.existsSync(DB_EXAMPLE_PATH)) {
  fs.copyFileSync(DB_EXAMPLE_PATH, DB_PATH);
  console.log("📄 Created data/db.json from template");
}

app.use(cors());
app.use(express.json());

// --- Helpers ---
function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// --- Categories ---
app.get("/api/categories", (req, res) => {
  const db = readDB();
  res.json(db.categories);
});

app.post("/api/categories", (req, res) => {
  const db = readDB();
  const category = { id: uuidv4(), ...req.body };
  db.categories.push(category);
  writeDB(db);
  res.status(201).json(category);
});

app.put("/api/categories/:id", (req, res) => {
  const db = readDB();
  const idx = db.categories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  db.categories[idx] = { ...db.categories[idx], ...req.body };
  writeDB(db);
  res.json(db.categories[idx]);
});

app.delete("/api/categories/:id", (req, res) => {
  const db = readDB();
  db.categories = db.categories.filter((c) => c.id !== req.params.id);
  writeDB(db);
  res.json({ ok: true });
});

// --- Invoices ---
app.get("/api/invoices", (req, res) => {
  const db = readDB();
  res.json(db.invoices);
});

app.get("/api/invoices/:id", (req, res) => {
  const db = readDB();
  const inv = db.invoices.find((i) => i.id === req.params.id);
  if (!inv) return res.status(404).json({ error: "Not found" });
  res.json(inv);
});

app.post("/api/invoices", (req, res) => {
  const db = readDB();
  const settings = db.settings;
  const year = new Date().getFullYear();
  const count = db.invoices.filter((i) =>
    i.number.startsWith(`${settings.invoicePrefix}-${year}`)
  ).length + 1;
  const number = `${settings.invoicePrefix}-${year}-${String(count).padStart(4, "0")}`;
  const invoice = {
    id: uuidv4(),
    number,
    status: "draft",
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  db.invoices.push(invoice);
  writeDB(db);
  res.status(201).json(invoice);
});

app.put("/api/invoices/:id", (req, res) => {
  const db = readDB();
  const idx = db.invoices.findIndex((i) => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  db.invoices[idx] = { ...db.invoices[idx], ...req.body };
  writeDB(db);
  res.json(db.invoices[idx]);
});

app.delete("/api/invoices/:id", (req, res) => {
  const db = readDB();
  db.invoices = db.invoices.filter((i) => i.id !== req.params.id);
  writeDB(db);
  res.json({ ok: true });
});

// --- Settings ---
app.get("/api/settings", (req, res) => {
  const db = readDB();
  res.json(db.settings);
});

app.put("/api/settings", (req, res) => {
  const db = readDB();
  db.settings = { ...db.settings, ...req.body };
  writeDB(db);
  res.json(db.settings);
});

app.listen(PORT, () => {
  console.log(`\n✅ Invoice API running at http://localhost:${PORT}\n`);
});
