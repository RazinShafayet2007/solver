import { Request, Response } from "express";
import { FetchAIResponse } from "../services/aiService";

export const getChatResponse = async (req: Request, res: Response) => {
    try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const aiReply = await FetchAIResponse(message);
    res.json({ reply: aiReply });
} catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
}
};