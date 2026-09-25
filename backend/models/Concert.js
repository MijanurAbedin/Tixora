import mongoose  from "mongoose";

const ConcertSchema = new mongoose.Schema({

    title:{
        type: String,
        required:true
    },
    artist:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    venue:{
        type:String,
        required:true 
    },
    date:{
        type:String,
        required:true
    },
    time:{
        type:String,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    totalSeats:{
        type:Number,
        required:true
    },
    availableSeats:{
        type:Number,
        required:true
    },
    image:{
        type:String
    },
    organizer:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }

},
{
    timestamps:true 
})

const Concert = mongoose.model("Concert",ConcertSchema);

export default Concert;
