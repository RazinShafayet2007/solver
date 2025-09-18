import { GoogleGenerativeAI } from "@google/generative-ai";
import { HarmCategory } from "@google/generative-ai";
import { HarmBlockThreshold } from "@google/generative-ai";

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not set in the environment variables.");
}

const genAI = new GoogleGenerativeAI(apiKey);

const model = genAI.getGenerativeModel({
    model: "gemini-2.5-pro",
});

const safetySettings = [
    {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
    },
    {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
    },
    {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
    },
    {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
    },
];

export const FetchAIResponse = async (prompt: string): Promise<string> => {
    try {
        console.log(`Sendong prompt to Gemini: "${prompt}"`);

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{text: prompt}] }], safetySettings
        });

        const response = result.response;

        if (!response.candidates || response.candidates.length === 0) {
            console.warn("AI response was blocked by safety settings.");
            return "My response was blocked due to safety filters. Please try rephrasing your message.";
        }

        const text = response.text();
        return text || "I'm sorry! I couldn't generate a response.";
    } catch (error) {
        console.log("Error fetching response from Gemini API:", error);
        return "An error occurred while communicating with the AI service. Please try again later.";
    }
};