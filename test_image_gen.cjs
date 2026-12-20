const { GoogleGenAI } = require("@google/genai");

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const response = await ai.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: 'A test image of a star wars character',
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '1:1'
        }
    });
    console.log("Success?", !!response.generatedImages[0].image.imageBytes);
  } catch (e) {
    console.error("Failed:", e.message);
  }
}
test();
