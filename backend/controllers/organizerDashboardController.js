import Concert from "../models/Concert.js";
import Booking from "../models/Booking.js";


export const getOrganizerDashboard = async (req, res, next) => {

    try {
        const organizerId = req.userId;
        const concerts = await Concert.find({ organizer:organizerId }).select("_id");
        const concertIds =concerts.map(concert => concert._id);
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