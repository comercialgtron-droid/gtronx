
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getSmartAdvice = async (materialName: string, thickness: string, time: number) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Como especialista em corte a laser CO2, dê uma dica curta e objetiva (máximo 200 caracteres) sobre como otimizar o corte de ${materialName} de ${thickness} que está levando ${time} minutos. Fale sobre velocidade, potência ou acabamento em PT-BR.`,
    });
    return response.text || "Dica não disponível no momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao carregar dicas inteligentes.";
  }
};
