
import { GoogleGenAI, Type } from "@google/genai";
import { GameCard, Archetype, Player } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateNarrative(
  card: GameCard, 
  player: Player
): Promise<string> {
  const prompt = `
    In the context of a cynical systemic satire game called "AXIOM: THE ARCHITECT'S MANDATE", 
    a player acting as "${player.archetype.name}" implemented the protocol "${card.name}".
    Effect: ${card.effectText}
    Satirical Point: ${card.satiricalPoint}
    
    Write a short (max 2 sentences), brutal, witty narrative snippet from the perspective of an omniscient, bored systems architect explaining why this calibration worked or backfired. 
    Maintain a cold, systemic, and slightly superior tone.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text?.trim() || "The engine processed your input. Efficiency remains within expected parameters.";
  } catch (error) {
    console.error("Gemini Narrative Error:", error);
    return card.satiricalPoint;
  }
}

export async function generateNewCard(domain: string): Promise<GameCard> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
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
