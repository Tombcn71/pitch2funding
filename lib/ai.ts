import { generateText } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { createOpenAI } from "@ai-sdk/openai"
import { DEFAULT_LENGTH, canvasFields, requiredFields, type PitchCanvas, type PitchLength } from "./pitch-canvas"
import { demoScript } from "./demo-script"

export type ScriptResult = { ok: true; script: string } | { ok: false; error: string }

const SYSTEM = `You are an expert pitch coach. You turn a founder's answers to the Best 3 Minutes Pitch Canvas into a spoken 3-minute pitch. The canvas has a fixed order, and you always follow it. You write short, clear, natural spoken sentences. You never invent facts, numbers or names that are not in the founder's answers.`

/** Schrijft een pitch-script van 3 minuten op basis van het canvas. */
export async function writePitchScript(canvas: PitchCanvas, minutes: PitchLength = DEFAULT_LENGTH): Promise<ScriptResult> {
  const missing = requiredFields.filter((f) => !canvas[f.key]?.trim())
  if (missing.length) return { ok: false, error: `Please fill in: ${missing.map((f) => f.label).join(", ")}.` }

  // OpenAI heeft voorrang; zonder OpenAI-sleutel Google Gemini; zonder beide een voorbeeldscript zodat alles klikbaar blijft
  const openaiKey = process.env.OPENAI_API_KEY
  const googleKey = process.env.GOOGLE_API_KEY
  if (!openaiKey && !googleKey) return { ok: true, script: demoScript(canvas) }

  const answered = canvasFields.filter((f) => canvas[f.key]?.trim())
  const input = answered.map((f) => `${f.label.toUpperCase()}:\n${canvas[f.key].trim().slice(0, 2000)}`).join("\n\n")
  // "Why you?" is een lijn door het hele verhaal, geen eigen onderdeel
  const parts = answered.filter((f) => f.key !== "why").map((f) => f.label)

  // Hoeveel woorden past in de gekozen tijd (ongeveer 130 woorden per minuut gesproken)
  const totalWords = minutes * 130
  const perPart = Math.max(10, Math.round(totalWords / Math.max(1, parts.length)))
  const sizeRule =
    minutes === 1
      ? `This is a ONE-minute pitch: at most ${totalWords} words in total. Every part is ONE short sentence of at most 15 words. Keep only the single strongest fact of each part.`
      : `The pitch is about ${minutes} minutes when spoken: about ${totalWords} words in total, so about ${perPart} words per part (${minutes === 2 ? "1 to 3" : "2 to 4"} short sentences).`

  const prompt = `Write the pitch from the founder's answers to the Pitch Canvas below.

${input}

Rules:
- Write these parts, in exactly this order, each with a "##" heading using exactly these names: ${parts.join(", ")}. Do not merge, skip, add or rename parts.
- "In one sentence" is one single memorable sentence that opens the pitch. Right after it, the pain: say clearly what hurts and for whom, with the founder's numbers.
- ${answered.some((f) => f.key === "why") ? 'The answer to "Why you?" is not a part of its own: weave it into the pitch where it fits best, in the first person.' : "Keep the founder personal: use the first person (we, I)."}
- One idea per part. ${sizeRule}
- Write to be spoken out loud: simple words, short sentences, no jargon, no bullet points, no bold.
- Keep every number, name and claim exactly as the founder gave it. If an answer is thin, stay close to it and do not add facts.
- "Call to action" is the last part: one clear next step for the audience, and a final sentence people remember.
- Write in the same language as the founder's answers.`

  try {
    // Gewoon model eerst; is dat niet beschikbaar voor deze account, dan het volgende (zodat de pitchbouwer nooit stopt)
    const models = openaiKey
      ? [process.env.OPENAI_MODEL || "gpt-6.2-astra", "gpt-6.2-sol", "gpt-4.1-mini"]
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
    // Te lang voor de gekozen tijd? Dan één keer laten inkorten.
    const wordCount = (t: string) => t.split(/\s+/).filter(Boolean).length
    if (wordCount(text) > totalWords * 1.2) {
      try {
        const { text: shorter } = await generateText({
          model: pick(models[0]),
          system: SYSTEM,
          prompt: `Shorten this pitch to at most ${totalWords} words. Keep every "##" heading and the same order. Keep the numbers and names exactly. Every part stays in simple spoken sentences. Return only the pitch.\n\n${text}`,
        })
        if (shorter.trim()) text = shorter
      } catch {
        // niet gelukt: de langere versie blijft staan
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
