import { generateText } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { createOpenAI } from "@ai-sdk/openai"
import { canvasFields, type PitchCanvas } from "./pitch-canvas"
import { demoScript } from "./demo-script"

export type ScriptResult = { ok: true; script: string } | { ok: false; error: string }

const SYSTEM = `You are an expert pitch writer. You write short, spoken startup pitches that are clear, concise and persuasive.`

/** Schrijft een pitch-script van 3 minuten op basis van het canvas. */
export async function writePitchScript(canvas: PitchCanvas): Promise<ScriptResult> {
  const missing = canvasFields.filter((f) => !canvas[f.key]?.trim())
  if (missing.length) return { ok: false, error: `Please fill in: ${missing.map((f) => f.label).join(", ")}.` }

  // OpenAI heeft voorrang; zonder OpenAI-sleutel Google Gemini; zonder beide een voorbeeldscript zodat alles klikbaar blijft
  const openaiKey = process.env.OPENAI_API_KEY
  const googleKey = process.env.GOOGLE_API_KEY
  if (!openaiKey && !googleKey) return { ok: true, script: demoScript(canvas) }

  const input = canvasFields
    .map((f) => `${f.label.toUpperCase()}:\n${canvas[f.key].trim().slice(0, 2000)}`)
    .join("\n\n")

  const prompt = `Create a professional startup pitch using the following information:

${input}

Format the pitch as a well-structured script to be spoken out loud. Keep it short and to the point. Include clear sections, transitions, and a compelling opening and closing. The pitch should be persuasive, concise, and follow best practices for pitch presentations.

Use Markdown: "##" for section headings, short paragraphs, and "-" for lists. Write the pitch in the same language as the information above.`

  try {
    // Gewoon model eerst; is dat niet beschikbaar voor deze account, dan het volgende (zodat de pitchbouwer nooit stopt)
    const models = openaiKey
      ? [process.env.OPENAI_MODEL || "gpt-6.2-sol", "gpt-4.1-mini"]
      : [process.env.GEMINI_MODEL || "gemini-flash-latest"]
    const pick = (name: string) =>
      openaiKey ? createOpenAI({ apiKey: openaiKey })(name) : createGoogleGenerativeAI({ apiKey: googleKey })(name)
    let text = ""
    for (const [i, name] of models.entries()) {
      try {
        ;({ text } = await generateText({ model: pick(name), system: SYSTEM, prompt }))
        break
      } catch (err) {
        console.error(`Pitch generation failed with ${name}:`, err)
        if (i === models.length - 1) throw err
      }
    }
    return { ok: true, script: text }
  } catch (err) {
    console.error("Pitch generation failed:", err)
    const message = err instanceof Error ? err.message : ""
    if (/credit|quota|rate/i.test(message)) {
      return { ok: false, error: "The AI service is busy right now. Please try again in a minute." }
    }
    return { ok: false, error: "Something went wrong while generating your pitch. Please try again." }
  }
}
