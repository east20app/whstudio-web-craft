import { streamResponse } from "npm:@lovable.dev/ai-gateway@0.1.21";

// Fallback when the owner's Gemini quota is exhausted; uses the Lovable AI Gateway.
export async function lovableFallback(
  instructions: string,
  prompt: string,
  schema: Record<string, unknown>,
) {
  const stream = await streamResponse({
    model: "openai/gpt-6.1-sol",
    instructions,
    input: [{ role: "user", content: prompt }],
    text: { format: { type: "json_schema", name: "project", strict: true, schema } },
  });
  let output = "";
  let completed = false;
  let tokens = 0;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") output += event.delta;
    else if (event.type === "response.completed") {
      completed = true;
      tokens = event.response.usage?.total_tokens || 0;
    }
  }
  if (!completed || !output.trim())
    throw new Error("A geração ficou incompleta. O crédito será devolvido.");
  try {
    return { artifact: JSON.parse(output) as unknown, tokens, model: "lovable/openai/gpt-6.1-sol" };
  } catch {
    throw new Error("A IA retornou um projeto inválido. O crédito será devolvido.");
  }
}
