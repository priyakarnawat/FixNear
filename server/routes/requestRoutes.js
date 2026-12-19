
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createRequest,
  getMyRequests,
  getOpenRequests,
  getProviderRequests,
  acceptRequest,
  rejectRequest,
  updateRequestStatus,
} = require("../controllers/requestController");

router.post("/", protect, createRequest);

router.get("/my", protect, getMyRequests);

router.get("/open", protect, getOpenRequests);

router.get("/provider", protect, getProviderRequests);

router.put("/:id/accept", protect, acceptRequest);

router.put("/:id/reject", protect, rejectRequest);

router.put("/:id/status", protect, updateRequestStatus);

module.exports = router;
