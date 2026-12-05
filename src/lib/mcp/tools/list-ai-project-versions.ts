import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";
import { artifactMetadata } from "../artifact";

export default defineTool({
  name: "list_ai_project_versions",
  title: "Listar versões de um projeto da WH AI",
  description: "Lista versões, resumos e caminhos de arquivos de um projeto pertencente à conta autorizada.",
  inputSchema: {
    project_id: z.string().uuid().describe("ID do projeto retornado por list_ai_projects."),
    limit: z.number().int().min(1).max(25).optional().describe("Quantidade máxima de versões, entre 1 e 25; padrão 10."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ project_id, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text" as const, text: "Autenticação OAuth obrigatória." }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data: project, error: projectError } = await supabase
      .from("builder_projects")
      .select("id")
      .eq("id", project_id)
      .maybeSingle();
    if (projectError) {
      return { content: [{ type: "text" as const, text: "Não foi possível consultar este projeto." }], isError: true };
    }
    if (!project) {
      return { content: [{ type: "text" as const, text: "Projeto não encontrado nesta conta." }], isError: true };
    }
    const { data, error } = await supabase
      .from("builder_generations")
      .select("id,project_id,status,artifact,created_at")
      .eq("project_id", project_id)
      .order("created_at", { ascending: false })
      .limit(limit ?? 10);
    if (error) {
      return { content: [{ type: "text" as const, text: "Não foi possível listar as versões deste projeto." }], isError: true };
    }
    const versions = (data ?? []).map((row) => {
      const metadata = artifactMetadata(row.artifact);
      return {
        id: String(row.id),
        project_id: String(row.project_id),
        status: String(row.status),
        summary: metadata.summary,
        files: metadata.files,
        created_at: String(row.created_at),
      };
    });
    const text = versions.length
      ? versions.map((version) => `${version.id}: ${version.status}; ${version.files.length} arquivos; ${version.summary ?? "sem resumo"}`).join("\n")
      : "Este projeto ainda não possui versões.";
    return {
      content: [{ type: "text" as const, text }],
      structuredContent: { versions },
    };
  },
});
