import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_ai_projects",
  title: "Listar projetos da WH AI",
  description: "Lista somente os projetos da WH Studio AI pertencentes à conta autorizada, com filtro opcional por tipo.",
  inputSchema: {
    kind: z.enum(["site", "system"]).optional().describe("Filtra por site ou sistema; omita para listar todos."),
    limit: z.number().int().min(1).max(50).optional().describe("Quantidade máxima de projetos, entre 1 e 50; padrão 20."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ kind, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text" as const, text: "Autenticação OAuth obrigatória." }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("builder_projects")
      .select("id,title,kind,created_at")
      .order("created_at", { ascending: false })
      .limit(limit ?? 20);
    if (kind) query = query.eq("kind", kind);
    const { data, error } = await query;
    if (error) {
      return { content: [{ type: "text" as const, text: "Não foi possível listar os projetos desta conta." }], isError: true };
    }
    const projects = (data ?? []).map((row) => ({
      id: String(row.id),
      title: String(row.title),
      kind: String(row.kind),
      created_at: String(row.created_at),
    }));
    const text = projects.length
      ? projects.map((project) => `${project.id}: ${project.title} (${project.kind})`).join("\n")
      : "Nenhum projeto encontrado nesta conta.";
    return {
      content: [{ type: "text" as const, text }],
      structuredContent: { projects },
    };
  },
});
