import { supabase } from "@/integrations/supabase/client";

export type OAuthAuthorizationDetails = {
  client?: {
    name?: string;
    redirect_uri?: string;
    redirect_uris?: string[];
  };
  scope?: string;
  scopes?: string[];
  granted_scope?: string;
  redirect_url?: string;
  redirect_to?: string;
};

export type OAuthDecision = {
  redirect_url?: string;
  redirect_to?: string;
};

type OAuthError = { message: string } | null;
type OAuthApi = {
  getAuthorizationDetails: (authorizationId: string) => Promise<{ data: OAuthAuthorizationDetails | null; error: OAuthError }>;
  approveAuthorization: (authorizationId: string) => Promise<{ data: OAuthDecision | null; error: OAuthError }>;
  denyAuthorization: (authorizationId: string) => Promise<{ data: OAuthDecision | null; error: OAuthError }>;
};

function oauthApi(): OAuthApi {
  return (supabase.auth as unknown as { oauth: OAuthApi }).oauth;
}

export function getOAuthAuthorizationDetails(authorizationId: string) {
  return oauthApi().getAuthorizationDetails(authorizationId);
}

export function approveOAuthAuthorization(authorizationId: string) {
  return oauthApi().approveAuthorization(authorizationId);
}

export function denyOAuthAuthorization(authorizationId: string) {
  return oauthApi().denyAuthorization(authorizationId);
}
