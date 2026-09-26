import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    concert: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Concert",
        required: true
    },
    seats: {
        type: Number,
        required: true,
        min: 1
    },
    totalPrice: {
        type: Number,
        required: true,
    },

    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled"],
        default: "pending"
    }
    // commissionRate: {
    //     type: Number,
    //     default: 0.01
    // },

    // platformCommission: {
    //     type: Number,
    //     default: 0
    // },

    // organizerEarning: {
    //     type: Number,
    //     default: 0
    // },
},
    {
        timestamps: true
    })

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;