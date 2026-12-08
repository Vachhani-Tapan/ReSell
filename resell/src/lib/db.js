import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

async function connectDB(){
    try{

        await mongoose.connect(MONGODB_URI);
        console.log("Connected Successfully")

    }catch(err){
        console.log("MongoDb connection failed" , err);
        throw err;
    }
}

export default connectDB;