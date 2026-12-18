import express from "express";
import { connectToDatabase } from "./database/connectionToDatabase.js";
import dotenv from "dotenv";
import authRoutes from "./routes/auth-route.js";
import cookieParser from "cookie-parser";
dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use("/api/auth", authRoutes);

app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true, status: "ok" });
});

if (process.env.NODE_ENV === "production") {
    app.use(express.static("dist"));
    app.get("/{*splat}", (req, res) => {
        res.sendFile(`${process.cwd()}/dist/index.html`);
    });
}

app.use((error, req, res, next) => {
    console.error(error);
    res.status(error.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === "production" ? "Internal server error" : error.message,
    });
});

const startServer = async () => {
    await connectToDatabase();
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
};

startServer().catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
});

export { app };