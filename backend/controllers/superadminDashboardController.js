import User from "../models/User.js";
import Concert from "../models/Concert.js"
import Booking from "../models/Booking.js";



export const getSuperadminDashboard = async (req, res, next) => {

    try {


        const totalUsers = await User.countDocuments({
            role: "user"
        });

        const totalOrganizers = await User.countDocuments({
            role: "organizer"
        })

        const totalConcerts = await Concert.countDocuments();
        const totalBookings = await Booking.countDocuments();




        const confirmedBookings = await Booking.countDocuments({
            status: "confirmed"
        });


        const pendingBookings = await Booking.countDocuments({
            status: "pending"
        });


        const cancelledBookings = await Booking.countDocuments({
            status: "cancelled"
        });


        const revenueResult = await Booking.aggregate([
            {
                $match: {
                    status: "confirmed"
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$totalPrice"
                    }
                }
            }
        ]);

        const totalRevenue = revenueResult[0]?.totalRevenue || 0;

        res.status(200).json({
            message: "Superadmin dashboard fetched successfully",

            dashboard: {
                totalUsers,
                totalOrganizers,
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





export const getSuperadminProfile = async (req, res, next) => {
    try {
        const superadmin = await User.findById(req.userId)
            .select("-password");

        if (!superadmin) {
            return res.status(404).json({
                message: "Superadmin not found"
            });
        }

        if (superadmin.role !== "superadmin") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        res.status(200).json({
            message: "Superadmin profile fetched successfully",
            profile: {
                name: superadmin.name,
                email: superadmin.email,
                role: superadmin.role,
                createdAt: superadmin.createdAt
            }
        });

    } catch (error) {
        next(error);
    }
};






export const getAllOrganizers = async (req, res) => {
    try {
        const organizers = await User.find({
            role: "organizer"
        })
        .select("-password")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            count: organizers.length,
            organizers
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Server error while fetching organizers"
        });
    }
};









export const getOrganizerDetails = async (req,res,next) =>{

try{
const id = req.params.id; 

const organizer = await User.findOne({
    _id: id,
    role: "organizer"

}).select("-password");

if(!organizer){
    return res.status(404).json({
        message:"Oraganizer not found"
    });
}




const concerts = await Concert.find({
    organizer: organizer._id
}).sort({ createdAt: -1});

const concertIds = concerts.map(
    concert => concert._id
);




 const bookingStats = await Booking.aggregate([
            {
                $match: {
                    concert: { $in: concertIds }
                }
            },
            {
                $group: {
                    _id: "$concert",

                    totalBookings: {
                        $sum: 1
                    },

                    confirmedBookings: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "confirmed"] },
                                1,
                                0
                            ]
                        }
                    },

                    pendingBookings: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "pending"] },
                                1,
                                0
                            ]
                        }
                    },

                    cancelledBookings: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "cancelled"] },
                                1,
                                0
                            ]
                        }
                    },

                    ticketsSold: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "confirmed"] },
                                "$seats",
                                0
                            ]
                        }
                    },

                    revenue: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "confirmed"] },
                                "$totalPrice",
                                0
                            ]
                        }
                    }
                }
            }
        ]);

      
        const concertsWithStats = concerts.map(concert => {
            const stats = bookingStats.find(
                item => item._id.toString() === concert._id.toString()
            );

            return {
                ...concert.toObject(),

                bookingStats: stats || {
                    totalBookings: 0,
                    confirmedBookings: 0,
                    pendingBookings: 0,
                    cancelledBookings: 0,
                    ticketsSold: 0,
                    revenue: 0
                }
            };
        });

        
        const totalBookings = bookingStats.reduce(
            (sum, item) => sum + item.totalBookings,
            0
        );

        const totalRevenue = bookingStats.reduce(
            (sum, item) => sum + item.revenue,
            0
        );

        const totalTicketsSold = bookingStats.reduce(
            (sum, item) => sum + item.ticketsSold,
            0
        );

       
        return res.status(200).json({
            organizer,

            summary: {
                totalConcerts: concerts.length,
                totalBookings,
                totalTicketsSold,
                totalRevenue
            },

            concerts: concertsWithStats
        });



}catch(error){
    console.log(error);
    next(error);
}

}



