import express from "express";
import { connectToDatabase } from "./database/connectionToDatabase.js";
import dotenv from "dotenv";
import authRoutes from "./routes/auth-route.js";
import cookieParser from "cookie-parser";
dotenv.config();

const app = express();
app.use(express.json());

app.use(cookieParser()); // this allow us to read data inside a cookie

app.get("/", (req, res) => {
    res.send("Hello World!");
});
connectToDatabase();

app.use("/api/auth", authRoutes);

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});