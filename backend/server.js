const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 5000;
const DB_FILE = "./data/posts.json";

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("Backend running");
});
function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.get("/api/posts", (req, res) => {
  const db = readDB();
  res.json(db.posts);
});

app.post("/api/posts", (req, res) => {
  const db = readDB();
  const newPost = {
    id: Date.now(),
    title: req.body.title,
    desc: req.body.desc,
    type: req.body.type,
    loc: req.body.loc,
    verified: false,
    createdAt: new Date()
  };
  db.posts.push(newPost);
  writeDB(db);
  res.json({ success: true });
});

app.put("/api/posts/:id", (req, res) => {
  const db = readDB();
  const post = db.posts.find(p => p.id == req.params.id);
  if (!post) return res.status(404).json({ error: "Not found" });

  post.verified = !post.verified;
  writeDB(db);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log("Backend running on http://localhost:" + PORT);
});
