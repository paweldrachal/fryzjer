
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { StylingParams, ShavePattern } from "../types";

export const generateMetamorphosis = async (
  base64Image: string,
  params: StylingParams
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const constructPrompt = (p: StylingParams) => {
    let prompt = `Jesteś światowej klasy stylistą w luksusowym atelier. Wykonaj realistyczną metamorfozę fryzury.\n\n`;
    
    if (p.isBald) {
      prompt += `KLIENT CHCE BYĆ ŁYSY:\n`;
      prompt += `- Zgól włosy całkowicie na zero.\n`;
      prompt += `- ${p.baldOptions.keepBeard ? 'ZACHOWAJ zarost/brodę jeśli występuje.' : 'USUŃ całkowicie zarost.'}\n`;
      prompt += `- ${p.baldOptions.keepEyebrows ? 'ZACHOWAJ brwi.' : 'USUŃ brwi.'}\n`;
    } else {
      prompt += `PARAMETRY STYLIZACJI BAZOWEJ:\n`;
      prompt += `- Płeć/Typ: ${p.gender}\n`;
      
      if (p.selectionMode === 'PRESET') {
        prompt += `- Konkretny styl: ${p.popularStyle}\n`;
      } else if (p.selectionMode === 'REFERENCE') {
        prompt += `- STYL Z REFERENCJI: Odwzoruj fryzurę z dołączonego drugiego zdjęcia. Zastosuj ten sam kształt, długość i ułożenie na głowie klienta z pierwszego zdjęcia.\n`;
      } else {
        prompt += `- Standardowe cięcie (skracanie obecnej fryzury):\n`;
        if (p.shortenCm) {
          prompt += `  * Skróć włosy o dokładnie: ${p.shortenCm} cm na całej długości.\n`;
        } else if (p.shortenPercent > 0) {
          prompt += `  * Skróć włosy o: ${p.shortenPercent}% ich obecnej długości.\n`;
        } else {
          prompt += `  * Delikatne odświeżenie końcówek bez drastycznej zmiany długości.\n`;
        }
      }

      prompt += `\nDODATKI I KOLORYZACJA (OPCJONALNE):\n`;
      prompt += `- Zmiana struktury włosów: ${p.structure}\n`;

      if (p.isColorEnabled) {
        prompt += `- Koloryzacja: ${p.colorMode} w odcieniu "${p.colorValue || 'naturalny'}"\n`;
      } else {
        prompt += `- Koloryzacja: ZACHOWAJ NATURALNY KOLOR WŁOSÓW klienta lub dobierz spójny z referencją, jeśli takowy występuje.\n`;
      }
      
      if (p.isPatternEnabled && p.pattern !== ShavePattern.NONE) {
        prompt += `- Wzór na wygolonym boku (${p.patternSide}): ${p.pattern === ShavePattern.CUSTOM ? p.patternText : p.pattern}\n`;
      }
    }

    prompt += `\n${p.description ? `DOPRECYZOWANIE (NOTATKI STYLISTY): ${p.description}\n` : ''}`;
    
    prompt += `
WYMAGANIA KRYTYCZNE:
1. ZACHOWAJ TWARZ I TŁO: Osoba na pierwszym zdjęciu musi być w 100% rozpoznawalna. Nie zmieniaj rysów twarzy ani otoczenia.
2. FOTOREALIZM: Włosy muszą mieć naturalny połysk, widoczne pasma i teksturę. Unikaj efektu CGI.
3. ESTETYKA PREMIUM: Zdjęcie musi wyglądać jak profesjonalna sesja lifestyle/beauty.
4. SPÓJNOŚĆ: Dopasuj oświetlenie nowych włosów do oświetlenia na oryginalnym zdjęciu klienta.
    `;
    return prompt;
  };

  try {
    const parts: any[] = [
      {
        inlineData: {
          data: base64Image.split(',')[1],
          mimeType: 'image/jpeg',
        },
      },
    ];

    if (params.selectionMode === 'REFERENCE' && params.referenceImage) {
      parts.push({
        inlineData: {
          data: params.referenceImage.split(',')[1],
          mimeType: 'image/jpeg',
        },
      });
    }

    parts.push({ text: constructPrompt(params) });

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
    });

    let imageUrl = '';
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) throw new Error("Błąd generowania obrazu.");
    return imageUrl;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
