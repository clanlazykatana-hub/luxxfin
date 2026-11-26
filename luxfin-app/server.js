const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let requests = [];

app.post("/api/requests", (req, res) => {
  const { userEmail, title, code } = req.body || {};
  if (!userEmail || !title || !code) {
    return res.status(400).json({ ok: false, error: "All fields are required" });
  }

  const item = {
    id: Date.now().toString(),
    userEmail: String(userEmail).trim(),
    title: String(title).trim(),
    code: String(code).trim(),
    status: "PENDING",
    createdAt: new Date().toLocaleString()
  };

  requests.unshift(item);
  res.json({ ok: true, item });
});

app.get("/api/my-requests", (req, res) => {
  const email = String(req.query.email || "").trim().toLowerCase();
  const mine = requests.filter((r) => r.userEmail.toLowerCase() === email);
  res.json({ ok: true, items: mine });
});

app.get("/adminpaneloto", (req, res) => {
  res.sendFile(path.join(__dirname, "adminpaneloto.html"));
});

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_PASS || "admin123";
  const provided = req.headers["x-admin-pass"];
  if (provided !== expected) {
    return res.status(401).json({ ok: false, error: "Invalid password" });
  }
  next();
}

app.get("/api/admin/requests", requireAdmin, (req, res) => {
  res.json({ ok: true, items: requests });
});

app.patch("/api/admin/requests/:id", requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!["APPROVED", "REJECTED"].includes(status)) {
    return res.status(400).json({ ok: false, error: "Invalid status" });
  }

  const target = requests.find((r) => r.id === req.params.id);
  if (!target) {
    return res.status(404).json({ ok: false, error: "Not found" });
  }

  target.status = status;
  res.json({ ok: true, item: target });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});