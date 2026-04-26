const express = require("express");
const path = require("path");
const app = express();
const db = require("./db");

// serve frontend files
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});
