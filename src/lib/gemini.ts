import { GoogleGenAI } from '@google/genai'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string

if (!apiKey || apiKey === 'your_gemini_api_key_here') {
  console.warn('⚠️ VITE_GEMINI_API_KEY not set in .env.local — AI features will not work.')
}

const ai = new GoogleGenAI({ apiKey })

export interface RedesignConcept {
  id: string
  label: string
  style: string
  description: string
  prompt: string
  ecoScore: number
  difficulty: 'Easy' | 'Medium' | 'Hard'
  tags: string[]
  generatedImageUrl?: string   // populated after Imagen call
}

export interface GarmentAnalysis {
  garmentType: string
  color: string
  condition: string
  concepts: RedesignConcept[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function stripJson(raw: string): string {
  return raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
}

// ─── Garment Analysis (Gemini Vision) ─────────────────────────────────────────

const RESPONSE_FORMAT = `{
  "garmentType": "string",
  "color": "string",
  "condition": "string",
  "concepts": [
    {
      "id": "concept_1",
      "label": "string (creative name)",
      "style": "string (style category e.g. Streetwear, Boho, Minimalist, Y2K, Cottagecore)",
      "description": "string (2-3 vivid sentences describing the transformation)",
      "prompt": "string (detailed, specific visual prompt for this redesign based on what is visible in the garment photo)",
      "ecoScore": number (60-100),
      "difficulty": "Easy|Medium|Hard",
      "tags": ["tag1","tag2","tag3"]
    }
  ]
}`

/**
 * Calls Gemini Vision to analyze the garment and produce 5 redesign concepts.
 */
export async function analyzeGarment(file: File): Promise<GarmentAnalysis> {
  const base64 = await fileToBase64(file)
  const mimeType = file.type as 'image/jpeg' | 'image/png' | 'image/webp'

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { data: base64, mimeType } },
          {
            text: `You are an expert sustainable fashion AI for UCB (United Colors of Benetton).
Carefully analyze this garment photo — note its exact type, material, color, pattern, and condition.
Generate exactly 5 creative, distinct sustainable redesign concepts covering a wide variety of styles (e.g. Streetwear, Boho, Minimalist, Y2K, Cottagecore, Utility, Avant-Garde).
Each concept must be radically different from the others in aesthetic direction.
For each concept, write a highly specific visual prompt that clearly describes how THIS exact garment (referencing its actual color/fabric/cut from the photo) is transformed.
Reply ONLY with raw JSON matching this schema (5 concept objects with ids concept_1 through concept_5): ${RESPONSE_FORMAT}`,
          },
        ],
      },
    ],
    config: { temperature: 1.0, maxOutputTokens: 4096 },
  })

  return JSON.parse(stripJson(response.text ?? '')) as GarmentAnalysis
}

// ─── Image Generation (Imagen 4) ─────────────────────────────────────────────

/**
 * Generates a photorealistic visual of a redesigned garment using Imagen 4.
 * The concept prompt already contains garment-specific details from Gemini Vision analysis.
 * Returns a data URL (base64 PNG) ready to use in <img src={...}>.
 */
export async function generateRedesignImage(
  prompt: string,
  _sourceImageBase64?: string,  // reserved for future image-to-image support
  _sourceMimeType?: string,
): Promise<string> {
  const enhancedPrompt = `Professional sustainable fashion editorial photograph. ${prompt}.
Clean white or light grey studio background, soft natural lighting, garment displayed on a mannequin or flat lay, ultra-realistic, high resolution, no people, no text overlays, no watermarks.`

  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: enhancedPrompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/png',
      aspectRatio: '3:4',
    },
  })

  const imageBytes = response.generatedImages?.[0]?.image?.imageBytes
  if (!imageBytes) throw new Error('No image bytes returned from Imagen 4')

  return `data:image/png;base64,${imageBytes}`
}


// ─── Mood Analysis (Gemini Text) ──────────────────────────────────────────────

/**
 * Calls Gemini to produce a mood-aligned color palette and outfit recommendation.
 */
export async function analyzeMood(mood: string, journal: string): Promise<{
  colorPalette: string[]
  outfitName: string
  reasoning: string
  stylingTips: string[]
}> {
  const prompt = `You are a fashion AI for UCB's sustainable platform.
Mood: "${mood}". Journal: "${journal || 'No journal provided.'}".
Use color psychology and sustainable fashion principles.
Reply ONLY with raw JSON:
{
  "colorPalette": ["#hex1","#hex2","#hex3"],
  "outfitName": "Creative outfit name",
  "reasoning": "2-sentence color psychology explanation",
  "stylingTips": ["tip1","tip2","tip3"]
}`

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: { temperature: 0.8 },
  })

  return JSON.parse(stripJson(response.text ?? ''))
}
