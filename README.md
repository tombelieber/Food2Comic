<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/logo-light.svg">
    <img alt="Food2Comic" src="./docs/assets/logo-dark.svg" width="420">
  </picture>
</p>

<h3 align="center">Turn any food photo into a kid-friendly cultural comic strip with Gemini &amp; Imagen.</h3>
<p align="center">Upload a dish photo &rarr; <code>gemini-2.5-flash</code> writes a 4&ndash;8 panel cultural story (繁體中文 / English) &rarr; <code>imagen-4.0-generate-001</code> illustrates every panel.</p>

<p align="center">
  <a href="#how-it-works"><strong>Pipeline</strong></a>
  &nbsp;&bull;&nbsp;
  <a href="#features"><strong>Features</strong></a>
  &nbsp;&bull;&nbsp;
  <a href="#run-locally"><strong>Run Locally</strong></a>
  &nbsp;&bull;&nbsp;
  <a href="#license"><strong>License</strong></a>
</p>

<p align="center">
  <a href="https://github.com/tombelieber/Food2Comic/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/tombelieber/Food2Comic?style=flat-square&color=E11D48&logo=github&logoColor=white&label=Stars"></a>
  <a href="./package.json"><img alt="React 19 + TypeScript + Vite" src="https://img.shields.io/badge/React%2019-TypeScript%20%2B%20Vite-3178C6?style=flat-square&logo=react&logoColor=white"></a>
  <a href="./services/geminiService.ts"><img alt="Gemini 2.5 Flash + Imagen 4.0" src="https://img.shields.io/badge/Google%20GenAI-Gemini%202.5%20%2B%20Imagen%204.0-4285F4?style=flat-square&logo=googlegemini&logoColor=white"></a>
  <a href="./LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-E3B341?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://x.com/Tangwingho"><img alt="Follow @Tangwingho on X" src="https://img.shields.io/badge/X%20%40Tangwingho-000000?style=for-the-badge&logo=x&logoColor=white"></a>
  <a href="https://www.threads.com/@tomtang3.ai"><img alt="Follow @tomtang3.ai on Threads" src="https://img.shields.io/badge/Threads%20%40tomtang3.ai-101010?style=for-the-badge&logo=threads&logoColor=white"></a>
</p>

<p align="center">
  &#11088; <em>Star this repo if you build playful multimodal educational apps with Gemini.</em>
</p>

---

## How It Works

<p align="center">
  <img src="./docs/assets/pipeline.svg" alt="Food2Comic Pipeline: Upload Photo to Gemini 2.5 Flash Storyboard to Imagen 4.0 Cartoon Panels" width="100%" />
</p>

---

## Features

- **Structured cultural storytelling (`services/geminiService.ts`):** Uses `gemini-2.5-flash` with strict JSON schema output (`food_detected`, `confidence`, `safety_gate`, `script`, `image_gen` consistency tokens) tailored for kids ages 6&ndash;12.
- **Consistent multi-panel art:** Calls `imagen-4.0-generate-001` (`1:1` aspect ratio) per panel with shared style, mascot consistency tokens, negative prompts, and in-panel speech bubble guidance.
- **Bilingual stories:** Generates stories in Traditional Chinese (`zh-TW`) or English (`en`) across 4&ndash;8 configurable panels.
- **Kid-safe guardrails:** Built-in `safety_gate` refuses unsafe uploads or photos depicting real people instead of food.

---

## Run Locally

Prerequisites: **Node.js 22+** and a [Google Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/tombelieber/Food2Comic.git
cd Food2Comic
npm install
echo "GEMINI_API_KEY=your_api_key_here" > .env.local
npm run dev
```

Open the printed local Vite URL, upload a food photo, pick `zh-TW` or `en` + panel count, and generate your comic strip.

---

## License

[MIT](./LICENSE) &mdash; Built by Tom Tang ([X `@Tangwingho`](https://x.com/Tangwingho) &middot; [Threads `@tomtang3.ai`](https://www.threads.com/@tomtang3.ai) &middot; [GitHub `@tombelieber`](https://github.com/tombelieber)).
