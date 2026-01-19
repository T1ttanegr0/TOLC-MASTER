
import { GoogleGenAI, Type } from "@google/genai";

// Always create a new instance using process.env.API_KEY directly as per guidelines
const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const analyzeStudyImage = async (base64Image: string, prompt: string) => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: prompt || "Analise esta imagem de estudo. Se houver um problema de matemática ou lógica, resolva-o e explique o passo a passo." }
      ]
    }
  });
  return response.text;
};

export const editStudyImage = async (base64Image: string, editPrompt: string) => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: editPrompt }
      ]
    }
  });

  // Find the image part in the response as per guidelines, do not assume it is the first part
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};

export const getExplanation = async (question: string, userAnswer: string, correctAnswer: string, lang: string) => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Questão: ${question}\nResposta do usuário: ${userAnswer}\nResposta correta: ${correctAnswer}\nPor favor, explique por que a resposta correta é esta e onde o usuário pode ter errado. Responda no idioma: ${lang}.`,
  });
  return response.text;
};

export const generateFlashcardContent = async (subject: string, lang: string) => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Crie um flashcard de revisão de alta qualidade para o assunto: ${subject}.
    O flashcard deve focar em um conceito fundamental que os alunos do TOLC costumam errar.
    Retorne no formato JSON estrito:
    {
      "front": "Pergunta curta ou conceito",
      "back": "Explicação clara e mnemônico ou dica rápida"
    }
    Idioma: ${lang}`,
    config: {
      responseMimeType: "application/json",
    }
  });
  
  try {
    return JSON.parse(response.text);
  } catch (e) {
    return { 
      front: `Review: ${subject}`, 
      back: "Consulte o material oficial para este tópico." 
    };
  }
};
