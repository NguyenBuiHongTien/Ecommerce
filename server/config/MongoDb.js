import mongoose from "mongoose";

export default async function connectDatabase() {
    const database = await mongoose.connect(process.env.MONGO_URL);
    console.log("MongoDB connected");
    return database;
}
