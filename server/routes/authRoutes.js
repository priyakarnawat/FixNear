const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

// Register a new account
router.post("/register", registerUser);

// Login to an existing account
router.post("/login", loginUser);

module.exports = router;