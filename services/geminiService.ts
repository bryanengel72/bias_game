import { GoogleGenAI, Type } from "@google/genai";
import { GameCard, Archetype, Player } from '../types';

// Lazy initialization to prevent crash on load if key is missing
let ai: GoogleGenAI | null = null;

const getAI = () => {
  if (!ai) {
    const apiKey = process.env.API_KEY;
    if (apiKey && apiKey !== "undefined") {
      ai = new GoogleGenAI({ apiKey });
    } else {
      console.warn("Gemini API Key is missing. AI features will be disabled.");
    }
  }
  return ai;
};

export async function generateNarrative(
  card: GameCard,
  player: Player
): Promise<string> {
  const client = getAI();
  if (!client) {
    return card.satiricalPoint || "System processing...";
  }

  const prompt = `
    In the context of a cynical systemic satire game called "AXIOM: THE ARCHITECT'S MANDATE", 
    a player acting as "${player.archetype.name}" implemented the protocol "${card.name}".
    Effect: ${card.effectText}
    Satirical Point: ${card.satiricalPoint}
    
    Write a short (max 2 sentences), brutal, witty narrative snippet from the perspective of an omniscient, bored systems architect explaining why this calibration worked or backfired. 
    Maintain a cold, systemic, and slightly superior tone.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.0-flash-exp', // Updated model
      contents: prompt,
    });
    return response.text?.trim() || "The engine processed your input. Efficiency remains within expected parameters.";
  } catch (error) {
    console.error("Gemini Narrative Error:", error);
    return card.satiricalPoint;
  }
}

export async function generateNewCard(domain: string): Promise<GameCard> {
  const client = getAI();
  if (!client) {
    throw new Error("AI service not available (Missing API Key)");
  }

  const response = await client.models.generateContent({
    model: 'gemini-2.0-flash-exp',
    contents: `Generate a new satirical systemic game card for the domain: ${domain} in the game "AXIOM: THE ARCHITECT'S MANDATE".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          effectText: { type: Type.STRING },
          satiricalPoint: { type: Type.STRING },
          powerChange: { type: Type.NUMBER },
          publicTrust: { type: Type.NUMBER },
          mediaFavor: { type: Type.NUMBER }
        },
        required: ["name", "effectText", "satiricalPoint", "powerChange", "publicTrust", "mediaFavor"]
      }
    }
  });

  const data = JSON.parse(response.text || '{}');
  return {
    id: Math.random().toString(36).substr(2, 9),
    name: data.name,
    domain: domain as any,
    effectText: data.effectText,
    satiricalPoint: data.satiricalPoint,
    powerChange: data.powerChange,
    statChanges: {
      publicTrust: data.publicTrust,
      mediaFavor: data.mediaFavor
    }
  };
}
