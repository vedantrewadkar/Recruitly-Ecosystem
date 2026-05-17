const db = require("../../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const adminLogin = (req, res) => {

    const { email, password } = req.body;

    const query = `
        SELECT * FROM Users
        WHERE email = ? AND role = 'admin'
    `;

    db.query(query, [email], async (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database error"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Admin not found"
            });
        }

        const admin = results[0];

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid password"
            });
        }

        const token = jwt.sign(
            {
                id: admin.id,
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );
return res.status(200).json({
    success: true,
    message: "Login successful",
    user: {
        user_id: admin.user_id,
        email: admin.email,
        role: admin.role
    },
    token
});

    });

};

const getDashboardStats = async (req, res) => {

    try {

        const candidatesQuery = `
            SELECT COUNT(*) AS total_candidates
            FROM Users
            WHERE role = 'candidate'
        `;

        const organizationsQuery = `
            SELECT COUNT(*) AS total_organizations
            FROM Organizations
        `;

        const jobsQuery = `
            SELECT COUNT(*) AS total_jobs
            FROM Jobs
        `;

        const applicationsQuery = `
            SELECT COUNT(*) AS total_applications
            FROM Applications
        `;

        db.query(candidatesQuery, (err1, candidateResult) => {

            if (err1) {
                return res.status(500).json({
                    success: false,
                    message: "Candidates count error"
                });
            }

            db.query(organizationsQuery, (err2, organizationResult) => {

                if (err2) {
                    return res.status(500).json({
                        success: false,
                        message: "Organizations count error"
                    });
                }

                db.query(jobsQuery, (err3, jobsResult) => {

                    if (err3) {
                        return res.status(500).json({
                            success: false,
                            message: "Jobs count error"
                        });
                    }

                    db.query(applicationsQuery, (err4, applicationsResult) => {

                        if (err4) {
                            return res.status(500).json({
                                success: false,
                                message: "Applications count error"
                            });
                        }

                        return res.status(200).json({
                            success: true,
                            data: {
                                total_candidates:
                                    candidateResult[0].total_candidates,

                                total_organizations:
                                    organizationResult[0].total_organizations,

                                total_jobs:
                                    jobsResult[0].total_jobs,

                                total_applications:
                                    applicationsResult[0].total_applications
                            }
                        });

                    });

                });

            });

        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};

const getCandidates = (req, res) => {

    const query = `
        SELECT
            user_id,
            email,
            mobile,
            role,
            created_at
        FROM Users
        WHERE role = 'candidate'
        AND is_deleted = 0
        ORDER BY created_at DESC
    `;

    db.query(query, (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch candidates"
            });
        }

        return res.status(200).json({
            success: true,
            total: results.length,
            data: results
        });

    });

};

const getOrganizations = (req, res) => {

    const query = `
        SELECT *
        FROM Organizations
        WHERE is_deleted = 0
        ORDER BY created_at DESC
    `;

    db.query(query, (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch organizations"
            });
        }

        return res.status(200).json({
            success: true,
            total: results.length,
            data: results
        });

    });

};

const getJobs = (req, res) => {

    const query = `
        SELECT *
        FROM Jobs
        WHERE is_deleted = 0
        ORDER BY created_at DESC
    `;

    db.query(query, (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch jobs"
            });
        }

        return res.status(200).json({
            success: true,
            total: results.length,
            data: results
        });

    });

};

const getApplications = (req, res) => {

    const query = `
        SELECT *
        FROM Applications
        WHERE is_deleted = 0
        ORDER BY created_at DESC
    `;

    db.query(query, (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch applications"
            });
        }

        return res.status(200).json({
            success: true,
            total: results.length,
            data: results
        });

    });

};

const toggleCandidateBlockStatus = (req, res) => {

    const { id } = req.params;

    const getUserQuery = `
        SELECT is_blocked
        FROM Users
        WHERE user_id = ?
        AND role = 'candidate'
    `;

    db.query(getUserQuery, [id], (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch candidate"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found"
            });
        }

        const currentStatus = results[0].is_blocked;

        const updatedStatus = currentStatus ? 0 : 1;

        const updateQuery = `
            UPDATE Users
            SET is_blocked = ?
            WHERE user_id = ?
        `;

        db.query(
            updateQuery,
            [updatedStatus, id],
            (updateError) => {

                if (updateError) {
                    return res.status(500).json({
                        success: false,
                        message: "Failed to update block status"
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: updatedStatus
                        ? "Candidate blocked successfully"
                        : "Candidate unblocked successfully",

                    is_blocked: updatedStatus
                });

            }
        );

    });

};

const toggleOrganizationBlockStatus = (req, res) => {

    const { id } = req.params;

    const getOrganizationQuery = `
        SELECT is_blocked
        FROM Organizations
        WHERE organization_id = ?
    `;

    db.query(getOrganizationQuery, [id], (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch organization"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Organization not found"
            });
        }

        const currentStatus = results[0].is_blocked;

        const updatedStatus = currentStatus ? 0 : 1;

        const updateQuery = `
            UPDATE Organizations
            SET is_blocked = ?
            WHERE organization_id = ?
        `;

        db.query(
            updateQuery,
            [updatedStatus, id],
            (updateError) => {

                if (updateError) {
                    return res.status(500).json({
                        success: false,
                        message: "Failed to update organization status"
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: updatedStatus
                        ? "Organization blocked successfully"
                        : "Organization unblocked successfully",

                    is_blocked: updatedStatus
                });

            }
        );

    });

};

const getRecentActivities = (req, res) => {

    const query = `

        SELECT
            'candidate' AS type,
            email AS title,
            'New candidate registered' AS message,
            created_at
        FROM Users
        WHERE role = 'candidate'
        AND created_at >= NOW() - INTERVAL 7 DAY

        UNION ALL

        SELECT
            'organization' AS type,
            name AS title,
            'New organization joined' AS message,
            created_at
        FROM Organizations
        WHERE created_at >= NOW() - INTERVAL 7 DAY

        UNION ALL

        SELECT
            'job' AS type,
            title,
            'New job posted' AS message,
            created_at
        FROM Jobs
        WHERE created_at >= NOW() - INTERVAL 7 DAY

        UNION ALL

        SELECT
            'application' AS type,
            application_id AS title,
            'New application submitted' AS message,
            created_at
        FROM Applications
        WHERE created_at >= NOW() - INTERVAL 7 DAY

        ORDER BY created_at DESC

        LIMIT 20
    `;

    db.query(query, (err, results) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch activities"
            });
        }

        return res.status(200).json({
            success: true,
            total: results.length,
            data: results
        });

    });

};

module.exports = {
    adminLogin,
    getDashboardStats,
    getCandidates,
    getRecentActivities,
    getOrganizations,
    getJobs,
    getApplications,
    toggleCandidateBlockStatus,
    toggleOrganizationBlockStatus
};

