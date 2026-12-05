import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  approveOAuthAuthorization,
  denyOAuthAuthorization,
  getOAuthAuthorizationDetails,
  type OAuthAuthorizationDetails,
} from "@/lib/supabase-oauth";

function scopeLabel(scope: string) {
  if (scope === "openid") return "Confirmar sua identidade";
  if (scope === "email") return "Compartilhar seu e-mail";
  if (scope === "profile") return "Compartilhar seu perfil básico";
  return `Permissão adicional solicitada: ${scope}`;
}

export default function OAuthConsent() {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<OAuthAuthorizationDetails | null>(null);
  const [account, setAccount] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!authorizationId) {
        setError("O pedido de conexão está incompleto. Solicite uma nova conexão no assistente.");
        return;
      }
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!sessionData.session) {
          const next = window.location.pathname + window.location.search;
          window.location.replace(`/ai?next=${encodeURIComponent(next)}`);
          return;
        }
        if (active) setAccount(sessionData.session.user.email ?? "Conta conectada");
        const { data, error: detailsError } = await getOAuthAuthorizationDetails(authorizationId);
        if (!active) return;
        if (detailsError) throw detailsError;
        const immediate = data?.redirect_url ?? data?.redirect_to;
        if (immediate && !data?.client) {
          window.location.assign(immediate);
          return;
        }
        if (!data) throw new Error("Pedido não encontrado");
        setDetails(data);
      } catch {
        if (active) setError("Não foi possível abrir este pedido. Ele pode ter expirado; solicite uma nova conexão no assistente.");
      }
    }
    void load();
    return () => { active = false; };
  }, [authorizationId]);

  async function decide(approve: boolean) {
    if (!authorizationId || busy) return;
    setBusy(true);
    setError("");
    try {
      const { data, error: decisionError } = approve
        ? await approveOAuthAuthorization(authorizationId)
        : await denyOAuthAuthorization(authorizationId);
      if (decisionError) throw decisionError;
      const target = data?.redirect_url ?? data?.redirect_to;
      if (!target) throw new Error("Redirect ausente");
      window.location.assign(target);
    } catch {
      setBusy(false);
      setError(approve
        ? "Não foi possível aprovar a conexão. Tente novamente ou solicite um novo pedido no assistente."
        : "Não foi possível cancelar a conexão. Tente novamente.");
    }
  }

  async function switchAccount() {
    setBusy(true);
    await supabase.auth.signOut();
    const next = window.location.pathname + window.location.search;
    window.location.replace(`/ai?next=${encodeURIComponent(next)}`);
  }

  const clientName = details?.client?.name ?? "este assistente";
  const redirectUri = details?.client?.redirect_uri ?? details?.client?.redirect_uris?.[0];
  const rawScopes = details?.granted_scope ?? (details?.scopes ? details.scopes.join(" ") : details?.scope) ?? "openid email profile";
  const scopes = [...new Set(rawScopes.split(/\s+/).filter(Boolean))];

  return (
    <main className="builder-theme min-h-dvh bg-background px-5 py-8 text-foreground">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-lg flex-col justify-center gap-6">
        <Link to="/" aria-label="WH Studio, início" className="self-center"><BrandLogo className="h-8 w-32" /></Link>
        <section className="border border-border bg-card p-6 sm:p-8" aria-busy={!details && !error}>
          <div className="mb-6 flex items-center gap-3 text-primary"><ShieldCheck aria-hidden="true" /><span className="text-xs font-medium uppercase tracking-wider">Conexão protegida</span></div>
          {error ? (
            <div role="alert">
              <h1 className="text-2xl font-medium">Não foi possível conectar</h1>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{error}</p>
              {details && <Button variant="outline" className="mt-6" disabled={busy} onClick={() => window.location.reload()}>Tentar novamente</Button>}
            </div>
          ) : !details ? (
            <p role="status" className="flex items-center gap-3 text-sm text-muted-foreground"><Loader2 className="animate-spin" />Carregando pedido de conexão…</p>
          ) : (
            <>
              <h1 className="text-2xl font-medium leading-tight">Conectar {clientName} ao WH Studio Sites</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Isso permite que {clientName} use este app como você.</p>
              <div className="mt-6 border-y border-border py-4 text-sm">
                <p className="text-xs text-muted-foreground">Conta conectada</p>
                <p className="mt-1 break-all">{account}</p>
                {redirectUri && <p className="mt-3 break-all text-xs text-muted-foreground">Retorno verificado: {redirectUri}</p>}
              </div>
              <div className="py-5">
                <h2 className="text-sm font-medium">Dados de identidade</h2>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">{scopes.map(scope => <li key={scope}>{scopeLabel(scope)}</li>)}</ul>
              </div>
              <div className="border-t border-border py-5">
                <h2 className="text-sm font-medium">Acesso neste app</h2>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <li>Consultar seus projetos da WH AI.</li>
                  <li>Consultar versões e arquivos desses projetos.</li>
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Isso não ignora as permissões do app. Nenhuma alteração, publicação, compra ou exclusão é permitida por estas ferramentas.</p>
              </div>
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <Button variant="outline" className="flex-1" disabled={busy} onClick={() => void decide(false)}>Cancelar conexão</Button>
                <Button className="flex-1" disabled={busy} onClick={() => void decide(true)}>{busy ? "Aguarde…" : "Aprovar conexão"}</Button>
              </div>
              <Button variant="link" size="sm" className="mt-4 w-full text-xs" disabled={busy} onClick={() => void switchAccount()}>Trocar de conta</Button>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
