import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listAiProjectsTool from "./tools/list-ai-projects";
import listAiProjectVersionsTool from "./tools/list-ai-project-versions";
import readAiProjectFileTool from "./tools/read-ai-project-file";

const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "wh-studio-sites",
  title: "WH Studio Sites",
  version: "1.0.0",
  instructions: "Consulte projetos, versões e arquivos da WH Studio AI da conta autorizada. Use list_ai_projects, depois list_ai_project_versions e read_ai_project_file. Todas as ferramentas são somente leitura e respeitam as permissões da conta.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [listAiProjectsTool, listAiProjectVersionsTool, readAiProjectFileTool],
});
