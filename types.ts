export enum Language {
    TraditionalChinese = 'zh-TW',
    English = 'en',
}

export interface Panel {
    id: string;
    thumbnail_prompt: string;
    speech_bubbles: string[];
    caption: string;
    notes: string;
}

export interface Script {
    title: string;
    moral: string;
    panels: Panel[];
}

export interface ImageGen {
    global_style: string;
    seed: number;
    panel_count: number;
    consistency_tokens: string[];
    negative_prompts: string[];
}

export interface ComicData {
    language: Language;
    food_detected: string;
    confidence: number;
    safety_gate: 'pass' | 'refuse';
    script: Script;
    image_gen: ImageGen;
}

export interface SavedComic {
  id: string;
  createdAt: number;
  comicData: ComicData;
  panelImages: string[];
}
