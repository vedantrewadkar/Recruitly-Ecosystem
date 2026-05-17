const express = require("express");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();
const {
    adminLogin,
    getDashboardStats,
    getApplications,
    getCandidates,
    getOrganizations,
    getJobs,
    toggleCandidateBlockStatus,
    toggleOrganizationBlockStatus,
    getRecentActivities
} = require("../controllers/adminController");


router.post("/login", adminLogin);

router.get(
    "/dashboard",
    verifyToken,
    getDashboardStats
);

router.get(
    "/candidates",
    verifyToken,
    getCandidates
);

router.get(
    "/organizations",
    verifyToken,
    getOrganizations
);

router.get(
    "/jobs",
    verifyToken,
    getJobs
);

router.get(
    "/applications",
    verifyToken,
    getApplications
);

router.put(
    "/candidate/toggle-block/:id",
    verifyToken,
    toggleCandidateBlockStatus
);

router.put("/organization/toggle-block/:id",
    verifyToken,
    toggleOrganizationBlockStatus
);


router.get(
    "/recent-activities",
    verifyToken,
    getRecentActivities
);

module.exports = router;