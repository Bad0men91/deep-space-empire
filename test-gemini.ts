import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function run() {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: "Hello",
      config: {
        responseMimeType: "application/json"
      }
    });
    console.log("3.6 flash success:", response.text);
  } catch (e: any) {
    console.error("3.6 Error:", e.message);
  }
}
run();
