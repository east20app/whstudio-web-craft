import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";
import { artifactFile } from "../artifact";

export default defineTool({
  name: "read_ai_project_file",
  title: "Ler um arquivo de projeto da WH AI",
  description: "Lê um arquivo de uma versão específica de um projeto pertencente à conta autorizada.",
  inputSchema: {
    project_id: z.string().uuid().describe("ID do projeto retornado por list_ai_projects."),
    generation_id: z.string().uuid().describe("ID da versão retornado por list_ai_project_versions."),
    path: z.string().min(1).max(300).describe("Caminho exato do arquivo listado na versão."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ project_id, generation_id, path }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text" as const, text: "Autenticação OAuth obrigatória." }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("builder_generations")
      .select("id,project_id,artifact")
      .eq("id", generation_id)
      .eq("project_id", project_id)
      .maybeSingle();
    if (error) {
      return { content: [{ type: "text" as const, text: "Não foi possível consultar esta versão." }], isError: true };
    }
    if (!data) {
      return { content: [{ type: "text" as const, text: "Versão não encontrada neste projeto e nesta conta." }], isError: true };
    }
    const file = artifactFile(data.artifact, path);
    if (!file) {
      return { content: [{ type: "text" as const, text: "Arquivo não encontrado nesta versão." }], isError: true };
    }
    return {
      content: [{ type: "text" as const, text: file.content }],
      structuredContent: { file },
    };
  },
});
