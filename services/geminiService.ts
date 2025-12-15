import { GoogleGenAI, Modality } from "@google/genai";

// Initialize the Gemini Client
// Note: In a real environment, protect your API Key.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchGuidanceAudio = async (): Promise<string | null> => {
  try {
    const prompt = `
      Act as a professional meditation instructor with a very calm, soothing, quiet female voice.
      Please generate a monologue lasting approximately 45 to 60 seconds.
      
      Topic: Introduction to a 1-hour breathing session.
      Instructions for the user:
      1. Sit comfortably with your back straight.
      2. Relax your shoulders and jaw.
      3. We will follow a rhythm: Inhale for 10 seconds, Exhale for 10 seconds.
      4. Focus your eyes on the visual circle to keep time.
      5. Let go of all distractions.
      
      Speak slowly, gently, and warmly. Do not start the counting yet, just set the mood and give the instructions.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' } // 'Kore' is typically mapped to a female voice in Google TTS contexts
          }
        }
      }
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return audioData || null;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};