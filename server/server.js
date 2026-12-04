import "dotenv/config";
import { randomBytes } from "node:crypto";
import express from "express";
import cors from "cors";
import fileUpload from "express-fileupload";
import connectDatabase from "./config/MongoDb.js";
import { demoImages, seedDemoData } from "./DataImport.js";
import { errorHandler, notFound } from "./Middleware/Errors.js";
import categoryRouter from "./Routes/CategoryRoutes.js";
import orderRouter from "./Routes/OrderRoutes.js";
import productRouter from "./Routes/ProductRoutes.js";
import uploadRouter from "./Routes/UploadRoutes.js";
import userRouter from "./Routes/UserRoutes.js";
import { communityRouter, supportRouter } from "./Routes/HelpCenterRoutes.js";
import { paypalClientId } from "./utils/paypal.js";

const demoMode = process.env.DEMO_MODE === "true";
if (demoMode && !process.env.JWT_SECRET) {
    process.env.JWT_SECRET = randomBytes(32).toString("hex");
}
if (!process.env.JWT_SECRET || !process.env.MONGO_URL) {
    throw new Error("Set MONGO_URL and JWT_SECRET before starting the server");
}
const database = await connectDatabase();
if (demoMode) {
    if (database.connection.name !== "ecommerce_demo") {
        throw new Error("Demo mode requires the dedicated ecommerce_demo database");
    }
    await seedDemoData();
}

const app = express();
app.use(express.json());
app.use(cors());
app.use(fileUpload({ useTempFiles: true }));

if (demoMode) app.use("/api/demo-images", express.static(demoImages));
app.use("/api/categories", categoryRouter);
app.use("/api/products", productRouter);
app.use("/api/users", userRouter);
app.use("/api/orders", orderRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/community", communityRouter);
app.use("/api/support", supportRouter);
app.get("/api/config/paypal", (req, res) => {
    res.json({ demoMode, clientId: paypalClientId() });
});
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server is running on port ${port}`));
