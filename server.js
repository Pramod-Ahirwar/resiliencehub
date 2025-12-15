const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let posts = [
  {
    id: "server1",
    type: "info",
    title: "Backend Working",
    desc: "Node.js server se data aa raha hai",
    loc: "Termux",
    verified: true,
    ts: Date.now(),
    node: "n1"
  }
];

app.get("/api/posts", (req, res) => {
  res.json(posts);
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
