
const mongoose = require("mongoose");
const ServiceRequest = require("../models/ServiceRequest");

const validCategories = [
  "Plumbing",
  "Electrical",
  "AC Repair",
  "Cleaning",
  "Other",
];

const validUrgencies = ["Normal", "Urgent"];

const isValidId = (id) => mongoose.isValidObjectId(id);

const hasRejected = (request, userId) =>
  request.rejectedBy.some(
    (id) => id.toString() === userId.toString()
  );

// Create a service request
const createRequest = async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        message: "Only customers can create service requests",
      });
    }

    const { title, category, description, address, urgency } = req.body;

    if (
      typeof title !== "string" ||
      typeof category !== "string" ||
      typeof description !== "string" ||
      typeof address !== "string" ||
      !title.trim() ||
      !category.trim() ||
      !description.trim() ||
      !address.trim()
    ) {
      return res.status(400).json({
        message: "Please fill all required fields correctly",
      });
    }

    if (!validCategories.includes(category.trim())) {
      return res.status(400).json({
        message: "Invalid service category",
      });
    }

    const selectedUrgency = urgency || "Normal";

    if (!validUrgencies.includes(selectedUrgency)) {
      return res.status(400).json({
        message: "Invalid urgency level",
      });
    }

    const request = await ServiceRequest.create({
      customer: req.user._id,
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      address: address.trim(),
      urgency: selectedUrgency,
    });

    return res.status(201).json({
      message: "Service request created successfully",
      request,
    });
  } catch (error) {
    console.error("Create request error:", error.message);

    return res.status(500).json({
      message: "Could not create request",
    });
  }
};

// Get requests for the logged-in customer
const getMyRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({
      customer: req.user._id,
    }).sort({ createdAt: -1 });

    return res.json(requests);
  } catch (error) {
    console.error("Get customer requests error:", error.message);

    return res.status(500).json({
      message: "Could not fetch requests",
    });
  }
};

// Get open requests not rejected by this provider
const getOpenRequests = async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        message: "Only providers can view open requests",
      });
    }

    const requests = await ServiceRequest.find({
      status: "Open",
      rejectedBy: { $ne: req.user._id },
    })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    return res.json(requests);
  } catch (error) {
    console.error("Get open requests error:", error.message);

    return res.status(500).json({
      message: "Could not fetch open requests",
    });
  }
};

// Get available and assigned requests for a provider
const getProviderRequests = async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        message: "Only providers can access this page",
      });
    }

    const requests = await ServiceRequest.find({
      $or: [
        {
          status: "Open",
          rejectedBy: { $ne: req.user._id },
        },
        {
          provider: req.user._id,
        },
      ],
    })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    return res.json(requests);
  } catch (error) {
    console.error("Get provider requests error:", error.message);

    return res.status(500).json({
      message: "Could not fetch provider requests",
    });
  }
};

// Accept a service request
const acceptRequest = async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        message: "Only providers can accept requests",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid request ID",
      });
    }

    const request = await ServiceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    if (request.status !== "Open") {
      return res.status(400).json({
        message: "This request is no longer available",
      });
    }

    if (hasRejected(request, req.user._id)) {
      return res.status(400).json({
        message: "You have already rejected this request",
      });
    }

    request.provider = req.user._id;
    request.status = "Accepted";

    await request.save();

    return res.json({
      message: "Request accepted successfully",
      request,
    });
  } catch (error) {
    console.error("Accept request error:", error.message);

    return res.status(500).json({
      message: "Could not accept request",
    });
  }
};

// Reject a service request for this provider
const rejectRequest = async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        message: "Only providers can reject requests",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid request ID",
      });
    }

    const request = await ServiceRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    if (request.status !== "Open") {
      return res.status(400).json({
        message: "Only open requests can be rejected",
      });
    }

    if (hasRejected(request, req.user._id)) {
      return res.status(400).json({
        message: "You have already rejected this request",
      });
    }

    request.rejectedBy.push(req.user._id);
    await request.save();

    return res.json({
      message: "Request rejected successfully",
    });
  } catch (error) {
    console.error("Reject request error:", error.message);

    return res.status(500).json({
      message: "Could not reject request",
    });
  }
};

// Update request status
const updateRequestStatus = async (req, res) => {
  try {
    if (req.user.role !== "provider") {
      return res.status(403).json({
        message: "Only providers can update request status",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid request ID",
      });
    }

    const { status } = req.body;

    const request = await ServiceRequest.findOne({
      _id: req.params.id,
      provider: req.user._id,
    });

    if (!request) {
      return res.status(404).json({
        message: "Request not found or not assigned to you",
      });
    }

    const allowedTransitions = {
      Accepted: "In Progress",
      "In Progress": "Completed",
    };

    if (allowedTransitions[request.status] !== status) {
      return res.status(400).json({
        message: "Invalid status transition",
      });
    }

    request.status = status;
    await request.save();

    return res.json({
      message: "Request status updated",
      request,
    });
  } catch (error) {
    console.error("Update request status error:", error.message);

    return res.status(500).json({
      message: "Could not update request",
    });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getOpenRequests,
  getProviderRequests,
  acceptRequest,
  rejectRequest,
  updateRequestStatus,
};
