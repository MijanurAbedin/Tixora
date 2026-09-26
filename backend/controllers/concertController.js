import Concert from "../models/Concert.js";
import Booking from "../models/Booking.js";


export const createConcert = async (req, res) => {
    const { title, artist, description, venue, date, time, price, totalSeats } = req.body;

    try {
        const concert = await Concert.create({
            title,
            artist,
            venue,
            description,
            date,
            time,
            price,
            totalSeats,
            availableSeats: totalSeats,
            organizer:req.userId

        });

        res.status(200).json({
            message: "Event successfully created",
            event: concert
        })

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server error"
        })

    }

}


// export const getAllConcert = async (req, res) => {


//     try {

//         const concerts = await Concert.find().sort({ createdAt: -1 });

//         res.status(200).json({
//             message: "All Concerts successfully fetched",
//             concerts
//         })

//     }
//     catch (error) {
//         res.status(500).json({
//             message: "Server error"
//         })

//     }
// }


export const getAllConcert = async (req, res) => {
    try {

        const concertQuery = Concert.find();

       
        if (req.userRole === "superadmin") {
            concertQuery.populate("organizer", "name email");
        }

        const concerts = await concertQuery.sort({ createdAt: -1 });

        return res.status(200).json({
            message: "All Concerts successfully fetched",
            concerts
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};





export const getConcertById = async (req, res) => {
    try {
        const concertQuery = Concert.findById(req.params.id);

       
        if (req.userRole === "superadmin") {
            concertQuery.populate("organizer", "name email");
        }

        const concert = await concertQuery;

        if (!concert) {
            return res.status(404).json({
                message: "Concert not found"
            });
        }

        if (req.userRole === "superadmin") {

            const bookingStats = await Booking.aggregate([
                {
                    $match: {
                        concert: concert._id
                    }
                },
                {
                    $group: {
                        _id: null,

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

                        totalRevenue: {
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

            return res.status(200).json({
                message: "Concert fetched successfully",
                concert,
                bookingStats: bookingStats[0] || {
                    totalBookings: 0,
                    confirmedBookings: 0,
                    pendingBookings: 0,
                    cancelledBookings: 0,
                    ticketsSold: 0,
                    totalRevenue: 0
                }
            });
        }

        return res.status(200).json({
            message: "Concert fetched successfully",
            concert
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};






export const updateConcertById = async (req, res) => {
    try {
        const concert = await Concert.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!concert) {
            return res.status(404).json({
                message: "Concert not found"
            });
        }

        res.status(200).json({
            message: "Concert updated successffully",
            concert
        })
    } catch (error) {
        console.log(error);
        res.status(500).json(({
            message: "Server Error"
        }))
    }
}


export const deleteConcert = async (req, res) => {
    try {
        const concert = await Concert.findByIdAndDelete(req.params.id);

        if (!concert) {
            return res.status(400).json({
                message: "Concert not found"
            }) 
        };

          res.status(200).json({
                message: "Concert deleted successffully"
                
            })
 
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: "Server Error"
        })
    }

}

export const getMyConcerts = async (req, res, next) => {
  try {
    const concerts = await Concert.find({
      organizer: req.userId
    });

    res.status(200).json({
      message: "My concerts fetched successfully",
      concerts
    });
  } catch (error) {
   
     next(error);
  }
};