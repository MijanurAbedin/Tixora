import Concert from "../models/Concert.js";
import Booking from "../models/Booking.js";
import User from "../models/User.js";
import OrganizerApplication from "../models/OrganizerApplication.js";

export const getOrganizerDashboard = async (req, res, next) => {

    try {
        const organizerId = req.userId;
        const concerts = await Concert.find({ organizer: organizerId }).select("_id");
        const concertIds = concerts.map(concert => concert._id);
        const totalConcerts = concerts.length;
        const totalBookings = await Booking.countDocuments({
            concert: { $in: concertIds }
        });


        const confirmedBookings = await Booking.countDocuments({
            concert: { $in: concertIds },
            status: "confirmed"
        });

        const pendingBookings = await Booking.countDocuments({
            concert: { $in: concertIds },
            status: "pending"
        })

        const cancelledBookings = await Booking.countDocuments({
            concert: { $in: concertIds },
            status: "cancelled"
        });

        const revenueResult = await Booking.aggregate([
            {
                $match: {
                    concert: { $in: concertIds },
                    status: "confirmed"
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalPrice" }
                }
            }
        ]);

        const totalRevenue = revenueResult[0]?.totalRevenue || 0;

        res.status(200).json({
            message: "Organizer dashboard fetched successfully",
            dashboard: {
                totalConcerts,
                totalBookings,
                confirmedBookings,
                pendingBookings,
                cancelledBookings,
                totalRevenue
            }
        });





    } catch (error) {
        console.log(error);
        next(error);
    }

}






export const getOrganizerProfile = async (req, res, next) => {

    try {

        const user = await User.findById(req.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "Organizer not found"
            })
        }

        if (user.role !== "organizer") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const application = await OrganizerApplication.findOne({ user: req.userId })
            .select("-documents");

        if (!application) {
            return res.status(404).json({
                messasge: "Application not found"
            })
        };

        res.status(200).json({
            message: "Application feteched successffully",
            profile: {
                user: {
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    signUpType: user.signUpType,
                    approvalStatus: user.approvalStatus
                },
                organizerDetails: application
            }
        });




    } catch (error) {
        console.log(error);
        next(error);
    }


}








export const getOrgaizerAnalytics = async (req, res, next) => {


    try {
        const organizerId = req.userId;


        const concerts = await Concert.find({
            organizer: organizerId
        }).select("_id title");

        const concertIds = concerts.map(concert => concert._id);


        const analytics = await Booking.aggregate([


            {
                $match: {
                    concert: { $in: concertIds }

                }

            },

            {
                $group : {
                    _id : "$concert",

                    totalBookings: {$sum: 1},

                    confirmedBookings: {
                        $sum: {
                            $cond: [{ $eq : ["$status", "confirmed"]},1,0]
                        }
                    },


                    pendingBookings : {
                        $sum :{
                            $cond : [{ $eq : ["$status", "pending"]},1,0]
                        }
                    },

                     cancelledBookings : {
                        $sum :{
                            $cond : [{ $eq : ["$status", "cancelled"]},1,0]
                        }
                    },

                     totalTicketsSold : {
                        $sum :{
                            $cond : [{ $eq : ["$status", "confirmed"]}, "$seats",0]
                        }
                    },

                    totalRevenue: {
                        $sum :{
                            $cond : [{ $eq : ["$status", "confirmed"]}, "$totalPrice",0]
                        }
                    }


                }
            }
           
        ])


        const finalAnalytics = concerts.map(concert => {
            const stats = analytics.find(
                item => item._id.toString() === concert._id.toString()

            );

            return {
                concertId : concert._id,
                concertTitle : concert.title,
                totalBookings : stats?. totalBookings || 0,
                confirmedBookings : stats?. confirmedBookings || 0,
                pendingBookings: stats?.pendingBookings || 0,
                cancelledBookings: stats?.cancelledBookings || 0,
                totalTicketsSold: stats?.totalTicketsSold || 0,
                totalRevenue: stats?.totalRevenue || 0
            };
        });

        res.status(200).json({
            message :" Organizer analytics feteched successfully",
            analytics: finalAnalytics
        });


    } catch (error) {
        console.log(error);
        next(error);
    }

}



