import { GoogleGenAI } from "@google/genai";
import { NetworkStats, OnuData } from "../types";

const initGenAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const analyzeNetworkHealth = async (
  stats: NetworkStats,
  onuData: OnuData
): Promise<string> => {
  try {
    const ai = initGenAI();
    
    const prompt = `
      Act as a senior network engineer. Analyze the following diagnostics for a GPON Fiber connection:
      
      Ping Statistics:
      - Average Latency: ${stats.avgPing.toFixed(2)} ms
      - Jitter: ${stats.jitter.toFixed(2)} ms
      - Packet Loss: ${stats.packetLoss.toFixed(2)} %
      
      ONU Optical Metrics:
      - RX Optical Power: ${onuData.rxPower.toFixed(2)} dBm
      - Temperature: ${onuData.temperature} °C
      - Status: ${onuData.status}
      
      Provide a concise summary (max 3 sentences) of the connection health. 
      Specifically comment on whether the optical power (dBm) is within the healthy range (-8 to -27 dBm) and if the jitter/packet loss indicates a problem.
      Suggest a quick fix if issues are found.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini analysis failed", error);
    return "Unable to perform AI analysis at this time. Please check your API key.";
  }
};