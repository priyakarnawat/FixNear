
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));

app.get("/", (req, res) => {
  res.json({ message: "FixNear API is running" });
});

connectDB();

app.listen(PORT, () => {
  console.log(`FixNear server is running on http://localhost:${PORT}`);
});
