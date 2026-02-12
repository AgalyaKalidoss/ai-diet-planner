import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, NutritionInfo } from "../types";

// Always initialize with named parameter and process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  // Analyzes food images using gemini-3-flash-preview
  analyzeFoodImage: async (base64: string): Promise<NutritionInfo[]> => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: "Analyze the food in this image and provide estimated nutritional data (calories, protein, carbs, fat) for standard portions. Return ONLY a JSON array." },
            { inlineData: { mimeType: 'image/jpeg', data: base64.split(',')[1] } }
          ]
        }
      ],
      config: {
        thinkingConfig: { thinkingBudget: 0 }, // Disable thinking to suppress thoughtSignature warning
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              food: { type: Type.STRING },
              calories: { type: Type.NUMBER },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fat: { type: Type.NUMBER },
            },
            required: ["food", "calories", "protein", "carbs", "fat"],
          }
        }
      }
    });
    try {
      return JSON.parse(response.text || "[]");
    } catch (e) {
      console.error("Gemini Vision JSON Parse Error:", e);
      return [];
    }
  },

  // Conversational AI for nutrition advice
  chat: async (message: string, history: any[]): Promise<string> => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [...history, { role: 'user', parts: [{ text: message }] }],
      config: {
        thinkingConfig: { thinkingBudget: 0 }, // Disable thinking to suppress thoughtSignature warning
        systemInstruction: "You are NutriAI, a supportive nutrition coach. Provide helpful and actionable advice.",
      }
    });
    return response.text || "I'm having trouble thinking right now.";
  },

  // Personalized diet strategy generation
  getDietSuggestions: async (profile: UserProfile): Promise<string> => {
    const prompt = `Generate a personalized diet plan for a user: Age ${profile.age}, Weight ${profile.weight}kg, Height ${profile.height}cm, Gender ${profile.gender}, Goal ${profile.goal}, Diet Preference ${profile.dietPreference}.`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        thinkingConfig: { thinkingBudget: 0 }, // Disable thinking to suppress thoughtSignature warning
        systemInstruction: "You are an expert nutritionist providing a science-based diet roadmap.",
      }
    });
    return response.text || "Could not generate suggestions.";
  }
};