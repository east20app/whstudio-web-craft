import { lazy, Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, Outlet, useLocation, useNavigationType } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { MotionConfig } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

import MaintenanceGate from "./components/MaintenanceGate";
import CinematicEntrance from "./components/CinematicEntrance";
import { TicketChatProvider } from "./components/tickets/TicketChat";

// Dashboard e páginas pesadas só carregam quando a rota abre —
// mantém o bundle do site público enxuto.
const ServicosPage = lazy(() => import("./pages/ServicosPage"));
const SistemasPage = lazy(() => import("./pages/SistemasPage"));
const OrcamentoPage = lazy(() => import("./pages/OrcamentoPage"));
const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));
const ContatoPage = lazy(() => import("./pages/ContatoPage"));
const SobrePage = lazy(() => import("./pages/SobrePage"));
const FeedbackPublicPage = lazy(() => import("./pages/FeedbackPublicPage"));
const DashboardLayout = lazy(() => import("./dashboard/DashboardLayout"));
const AIStudioPage = lazy(() => import("./pages/AIStudioPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const OAuthConsent = lazy(() => import("./pages/OAuthConsent"));
const RequireAuth = lazy(() =>
  import("./dashboard/RequireAuth").then((m) => ({ default: m.RequireAuth }))
);
const LoginPage = lazy(() => import("./dashboard/LoginPage"));
const PortfolioProjectPage = lazy(() => import("./pages/PortfolioProjectPage"));
const Overview = lazy(() => import("./dashboard/Overview"));
const BudgetsPage = lazy(() => import("./dashboard/BudgetsPage"));
const ClientsPage = lazy(() => import("./dashboard/ClientsPage"));
const ProjectsPage = lazy(() => import("./dashboard/ProjectsPage"));
const ServicesPage = lazy(() => import("./dashboard/ServicesPage"));
const MessagesPage = lazy(() => import("./dashboard/MessagesPage"));
const SettingsPage = lazy(() => import("./dashboard/SettingsPage"));
const FeedbacksPage = lazy(() => import("./dashboard/FeedbacksPage"));
const TicketsPage = lazy(() => import("./dashboard/TicketsPage"));
const PortfolioAdminPage = lazy(() => import("./dashboard/PortfolioAdminPage"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="min-h-[50vh] grid place-items-center bg-background">
    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" aria-label="Carregando página" />
  </div>
);

function RouteScroll() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP") return;
    if (!hash) window.scrollTo({ top: 0, behavior: "instant" });
    else document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash, navigationType]);

  return null;
}

const App = () => (
  <ThemeProvider attribute="class" forcedTheme="dark" disableTransitionOnChange>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <MotionConfig reducedMotion="user">
            <RouteScroll />
            <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
              <Route path="/ai" element={<Suspense fallback={<PageLoader />}><AIStudioPage /></Suspense>} />
              <Route path="/ai/projetos/:id" element={<Suspense fallback={<PageLoader />}><AIStudioPage /></Suspense>} />
              <Route
                element={
                  <CinematicEntrance><MaintenanceGate>
                    <TicketChatProvider>
                      <Outlet />
                    </TicketChatProvider>
                  </MaintenanceGate></CinematicEntrance>
                }
              >
                <Route path="/" element={<Index />} />
                <Route path="/servicos" element={<ServicosPage />} />
                <Route path="/sistemas" element={<SistemasPage />} />
                <Route path="/orcamento" element={<OrcamentoPage />} />
                <Route path="/planos" element={<Navigate to="/orcamento" replace />} />
                <Route path="/portfolio/:projectId" element={<Suspense fallback={<PageLoader />}><PortfolioProjectPage /></Suspense>} />
                <Route path="/portfolio" element={<PortfolioPage />} />
                <Route path="/contato" element={<ContatoPage />} />
                <Route path="/sobre" element={<SobrePage />} />
                <Route path="/feedback/:token" element={<FeedbackPublicPage />} />
              </Route>

              <Route path="/dashboard/login" element={<Suspense fallback={<PageLoader />}><LoginPage /></Suspense>} />
              <Route
                path="/dashboard"
                element={
                  <Suspense fallback={<PageLoader />}>
                    <RequireAuth>
                      <DashboardLayout />
                    </RequireAuth>
                  </Suspense>
                }
              >
                <Route index element={<Overview />} />
                <Route path="orcamentos" element={<BudgetsPage />} />
                <Route path="clientes" element={<ClientsPage />} />
                <Route path="projetos" element={<ProjectsPage />} />
                <Route path="servicos" element={<ServicesPage />} />
                <Route path="mensagens" element={<MessagesPage />} />
                <Route path="tickets" element={<TicketsPage />} />
                <Route path="portfolio" element={<PortfolioAdminPage />} />
                <Route path="feedbacks" element={<FeedbacksPage />} />
                <Route path="configuracoes" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </MotionConfig>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
