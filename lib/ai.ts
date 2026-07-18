import { generateText } from "ai";
import { groq } from "@ai-sdk/groq";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

export const feasibilitySchema = z.object({
  feasibilityScore: z.number().min(0).max(100),
  marketDemand: z.string(),
  competition: z.string(),
  risks: z
    .array(
      z.object({
        risk: z.string(),
        mitigation: z.string(),
      })
    )
    .min(1)
    .max(5),
  verdict: z.string(),
});

export type FeasibilityReport = z.infer<typeof feasibilitySchema>;

const SYSTEM_PROMPT = `You are a pragmatic startup analyst. Given a business idea, target market, target audience, and optional budget, produce an honest, critical feasibility assessment. Do not be overly optimistic — flag real risks. Base your reasoning on general market logic, competitive dynamics, and audience fit. Be specific to the idea given, not generic.

You must respond ONLY with a valid JSON object matching the following structure:
{
  "feasibilityScore": number, // integer from 0 to 100
  "marketDemand": string, // 2-3 sentences
  "competition": string, // 2-3 sentences, naming competitor types
  "risks": [
    {
      "risk": string,
      "mitigation": string
    }
  ], // 3 to 5 items
  "verdict": string // 2-3 sentences summary verdict
}

Ensure all keys and string values are enclosed in double quotes (valid JSON). Do not include markdown code block formatting (like \`\`\`json). Respond with only the raw string starting with '{' and ending with '}'.`;

export async function generateFeasibilityReport({
  ideaText,
  market,
  audience,
  budget,
}: {
  ideaText: string;
  market: string;
  audience: string;
  budget?: string;
}): Promise<FeasibilityReport> {
  const userPrompt = `Business idea: ${ideaText}
Target market/location: ${market}
Target audience: ${audience}
Budget range (if provided): ${budget || "Not provided"}

Assess this idea's feasibility. Provide:
1. A feasibility score from 0-100 (0 = not feasible, 100 = highly feasible)
2. A market demand assessment (2-3 sentences)
3. A competition landscape analysis (2-3 sentences, name plausible competitor types if not specific companies)
4. 3-5 top risks, each with a concrete mitigation suggestion
5. A short verdict summary (2-3 sentences) stating whether to pursue, pivot, or reconsider`;

  // Choose the model provider based on available keys
  let model;
  if (process.env.GROQ_API_KEY) {
    model = groq("llama-3.3-70b-versatile");
  } else if (process.env.OPENAI_API_KEY) {
    model = openai("gpt-4o-mini");
  } else {
    throw new Error("No AI API provider key is configured. Please provide GROQ_API_KEY or OPENAI_API_KEY.");
  }

  // Invoke model via generateText (JSON Mode fallback)
  const { text } = await generateText({
    model,
    system: SYSTEM_PROMPT,
    prompt: userPrompt,
  });

  // Clean code blocks if returned in raw text
  let cleanedText = text.trim();
  if (cleanedText.startsWith("```")) {
    cleanedText = cleanedText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
  }

  // Parse and validate object structure using Zod schema
  const parsed = JSON.parse(cleanedText);
  return feasibilitySchema.parse(parsed);
}
