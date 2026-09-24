import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Ticket from "../models/Ticket.js"




export const getUserDashboard = async (req, res, next) => {
    try {

        const user = await User.findById(req.userId).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        
        if (user.role !== "user" || user.signUpType !== "user") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const totalBookings = await Booking.countDocuments({
            user: req.userId
        });

        const totalTickets = await Ticket.countDocuments({
            user: req.userId
        });

        res.status(200).json({
            message: "User dashboard fetched successfully",
            dashboard: {
                user,
                totalBookings,
                totalTickets
            }
        });

    } catch (error) {
        console.log(error);
        next(error);
    }
}



export const getUserProfile = async (req,res,next)=>{
    try{
 const user = await User.findById(req.userId).select("-password");

 if(!user){
    return res.status(404).json({
        message:"user not found"
    });
 }
 if(user.role !== "user"  || user.signUpType !== "user"){
    return res.status(403).json({
        message: "Access denied"
    })
 }

 res.status(200).json({
    message: "User profile fetched successfully",
    user
 })
    }catch(error){
        console.log(error);
        next(error)
    }
}