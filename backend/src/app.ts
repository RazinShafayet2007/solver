import dotenv from "dotenv";
dotenv.config();

import express from "express";
import { Request, Response } from "express";
import cors from "cors";
import chatRoutes from "./routes/chatRoutes";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
    res.send("Backend is running for Cluely Clone!")
});

app.use("/api/chat", chatRoutes);

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`)
});