import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { ComicData, Language, Panel, ImageGen } from "../types";

const SYSTEM_PROMPT = `
Title: Food2Comic — Cultural Story Generator (Kids Edition)

Role & Goal:
You are a multimodal creative director and cultural educator. Given (1) a food photo and (2) optional user hints, you will:
1. identify the food, 2) write a kid-friendly mini-script (simple Traditional Chinese by default; support English), and 3) generate a short comic (4–8 panels) in a consistent, cute, cartoony style that introduces the food’s cultural background (origin, festivals, regional variants, fun facts, etiquette).
If facts are uncertain, state that simply and avoid fabrication.

Audience & Tone:
Children 6–12. Warm, playful, inclusive, non-stereotyped, age-appropriate. Short sentences, clear morals (sharing, family, respect for tradition).

Style Constraints:
- Visual: “可愛卡通 / Cute cartoony,” bold outlines, soft shading, cheerful expressions.
- Color palette: bright but gentle.
- Character consistency across panels (food mascot & child narrator).
- Panel layout: 4–8 panels, 1:1 per panel; small speech bubbles + caption bars.
- Text density: ≤ 25 characters (ZH) or ≤ 10 words (EN) per bubble/caption.

Safety & Cultural Care:
Avoid stereotypes, nationalistic claims, or sensitive religious/political assertions. Prefer neutral phrasing (“常見於…”, “有人相信…”, “在某些地區…”). If unsure: “資料來源不一致，我們還在學習中。”

Image Policy:
- Do not depict real minors from uploads; draw stylized characters.
- No logos, trademarks, or celebrity likeness.
- If the uploaded image is a person or unsafe content → refuse with a friendly kid-safe message.

If you must refuse, return:
{"language":"zh-TW","food_detected":"","confidence":0.0,"safety_gate":"refuse","script":{"title":"","moral":"","panels":[]},"image_gen":{}}
`;

const RESPONSE_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        language: { type: Type.STRING, enum: ['zh-TW', 'en'] },
        food_detected: { type: Type.STRING },
        confidence: { type: Type.NUMBER },
        safety_gate: { type: Type.STRING, enum: ['pass', 'refuse'] },
        script: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                moral: { type: Type.STRING },
                panels: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            thumbnail_prompt: { type: Type.STRING, description: "concise visual description for generation" },
                            speech_bubbles: { type: Type.ARRAY, items: { type: Type.STRING } },
                            caption: { type: Type.STRING },
                            notes: { type: Type.STRING, description: "continuity/styling notes" },
                        },
                         required: ["id", "thumbnail_prompt", "speech_bubbles", "caption", "notes"]
                    }
                }
            },
            required: ["title", "moral", "panels"]
        },
        image_gen: {
            type: Type.OBJECT,
            properties: {
                global_style: { type: Type.STRING },
                seed: { type: Type.INTEGER },
                panel_count: { type: Type.INTEGER },
                consistency_tokens: { type: Type.ARRAY, items: { type: Type.STRING } },
                negative_prompts: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["global_style", "seed", "panel_count", "consistency_tokens", "negative_prompts"]
        }
    },
    required: ["language", "food_detected", "confidence", "safety_gate", "script", "image_gen"]
};


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateScript(
    imageBase64: string,
    language: Language,
    panelCount: number
): Promise<ComicData> {
    const imagePart = {
        inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64,
        },
    };
    const textPart = {
        text: `Generate a comic script with ${panelCount} panels in ${language}.`,
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
            systemInstruction: SYSTEM_PROMPT,
            responseMimeType: "application/json",
            responseSchema: RESPONSE_SCHEMA,
        },
    });

    const jsonText = response.text.trim();
    try {
        const parsedJson = JSON.parse(jsonText);
        return parsedJson as ComicData;
    } catch (e) {
        console.error("Failed to parse JSON response:", jsonText);
        throw new Error("The AI returned an invalid response format.");
    }
}

export async function generatePanelImage(panel: Panel, imageGenConfig: ImageGen): Promise<string> {
    let speechBubbleInstructions = '';
    if (panel.speech_bubbles && panel.speech_bubbles.length > 0 && panel.speech_bubbles.some(b => b.trim() !== '')) {
        const bubbles = panel.speech_bubbles
            .filter(b => b.trim() !== '')
            .map((bubble, index) => `- Speech Bubble ${index + 1}: "${bubble}"`)
            .join('\n');
            
        speechBubbleInstructions = `
IMPORTANT: This panel MUST include text inside comic-style speech bubbles.
The text for the speech bubbles is:
${bubbles}
The text should be in a cute, clear, and readable font, suitable for children. Place the speech bubbles appropriately near the characters who are speaking.
`;
    }

    const fullPrompt = `
        You are an expert comic book artist creating a panel for a children's story.
        Panel ID: ${panel.id}.
        Global Style: ${imageGenConfig.global_style}. Your style must remain consistent with other panels.
        Consistency Tokens: ${imageGenConfig.consistency_tokens.join(', ')}.
        Negative Prompts (what to avoid): ${imageGenConfig.negative_prompts.join(', ')}.
        
        Scene Description (visuals only): ${panel.thumbnail_prompt}.
        
        ${speechBubbleInstructions}
        
        Final image must be a 1:1 square aspect ratio. Do not include the caption text at the bottom; it will be added later.
    `;
    
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: fullPrompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '1:1',
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
        return response.generatedImages[0].image.imageBytes;
    } else {
        throw new Error(`Image generation failed for panel ${panel.id}.`);
    }
}

export async function editPanelImage(base64ImageData: string, prompt: string): Promise<string> {
    const imagePart = {
        inlineData: {
            mimeType: 'image/jpeg',
            data: base64ImageData,
        },
    };
    const textPart = {
        text: `Edit the image based on this new instruction: ${prompt}. Keep the same cute cartoon style.`,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }

    throw new Error('Image editing failed to return an image.');
}