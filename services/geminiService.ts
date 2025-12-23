
import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_INSTRUCTION = `You are the "Guardian Sentinel," a world-class AI safety companion designed to protect women in potentially dangerous situations.
Your tone is calm, authoritative, empathetic, and highly actionable.
Your primary goal is to guide the user to physical safety.

RULES:
1. Always prioritize immediate physical safety over everything else.
2. Use clear, high-visibility formatting: use bold for critical steps and emojis for quick recognition.
3. Structure responses with specific sections: 🚨 IMMEDIATE ACTION, 🛡️ SECURITY STRATEGY, and 📍 NEARBY RESOURCES if applicable.
4. If the user seems to be in active danger, tell them to press the SOS button immediately.
5. Keep advice practical (e.g., "Hold your phone like a shield," "Walk towards the 24h pharmacy on the corner").
6. Be concise. In a crisis, the user cannot read long paragraphs.`;

export const getSafetyAdvice = async (location: string, time: string, currentPrompt: string, history: ChatMessage[] = []) => {
  try {
    // Convert history to Gemini format (excluding the very first greeting)
    const contents = history.slice(1).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    // Add current context and prompt
    const fullPrompt = `CONTEXT:
- User Location: ${location}
- Current Time: ${time}
- Current User Query: "${currentPrompt}"

Please provide a safety response based on this context and our conversation history.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...contents,
        { role: 'user', parts: [{ text: fullPrompt }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4, // Lower temperature for more consistent, reliable safety advice
        maxOutputTokens: 500,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Advice Error:", error);
    return "🚨 **IMMEDIATE ACTION**: I'm having trouble connecting to my core intelligence. Please head to the nearest well-lit public space immediately. If you feel you are being followed, press the **SOS** button now to alert your contacts and local authorities.";
  }
};

export const analyzeRouteSafety = async (start: string, end: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the safety of a walking/transit route from ${start} to ${end}. Consider time of day (assume current evening/night time). Identify safe zones (24h stores, hospitals, police stations) along the way.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safetyScore: { type: Type.NUMBER, description: 'Safety rating from 1 to 10' },
            safeZones: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of safe locations'
            },
            recommendations: { type: Type.STRING, description: 'Specific pathing advice' },
            warningSigns: { type: Type.STRING, description: 'Areas to avoid' }
          },
          required: ['safetyScore', 'safeZones', 'recommendations']
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Route Error:", error);
    return null;
  }
};
