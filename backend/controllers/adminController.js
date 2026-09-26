import OrganizerApplication from "../models/OrganizerApplication.js";
import User from "../models/User.js"


export const getOrganizerApplications = async (req, res) => {
    try {
        const { status } = req.query;

        const filter = {};

        if (status) {
            const allowedStatuses = [
                "pending",
                "approved",
                "rejected"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: "Invalid application status"
                });
            }

            filter.status = status;
        }

        const applications = await OrganizerApplication.find(filter)
            .populate("user", "name email role signUpType")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: applications.length,
            applications
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};








export const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

       
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be approved or rejected"
            });
        }

        
        const application = await OrganizerApplication.findById(id);

        if (!application) {
            return res.status(404).json({
                message: "Organizer application not found"
            });
        }

        
        if (application.status !== "pending") {
            return res.status(400).json({
                message: "This application has already been reviewed"
            });
        }

        const user = await User.findById(application.user);

        if (!user) {
            return res.status(404).json({
                message: "Applicant user not found"
            });
        }

       
        application.status = status;
        await application.save();

        
        if (status === "approved") {
            user.role = "organizer";
            user.approvalStatus = "approved";
        } else {
            user.approvalStatus = "rejected";
        }

        await user.save();

      return res.status(200).json({
            message: `Organizer application ${status} successfully`,
            application,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                approvalStatus: user.approvalStatus
            }
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Server error while updating application"
        });
    }
};











