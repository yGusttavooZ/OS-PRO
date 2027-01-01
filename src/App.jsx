import { lazy, Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { TenantProvider } from '@/lib/TenantContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import RequireCompany from '@/components/RequireCompany';
import PlatformGuard from '@/components/PlatformGuard';
import RequireRole from '@/components/RequireRole';
import Layout from '@/components/Layout';
import ErrorBoundary from '@/components/ErrorBoundary';

// Páginas sob demanda: quem abre o login não baixa o painel da
// plataforma, o financeiro (gráficos) nem a impressão de OS.
const Landing = lazy(() => import('@/pages/Landing'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Onboarding = lazy(() => import('@/pages/Onboarding'));
const Ordens = lazy(() => import('@/pages/Ordens'));
const OrdemForm = lazy(() => import('@/pages/OrdemForm'));
const OrdemDetalhe = lazy(() => import('@/pages/OrdemDetalhe'));
const OrdemImprimir = lazy(() => import('@/pages/OrdemImprimir'));
const Clientes = lazy(() => import('@/pages/Clientes'));
const ClienteDetalhe = lazy(() => import('@/pages/ClienteDetalhe'));
const Equipamentos = lazy(() => import('@/pages/Equipamentos'));
const Financeiro = lazy(() => import('@/pages/Financeiro'));
const Configuracoes = lazy(() => import('@/pages/Configuracoes'));
const Plataforma = lazy(() => import('@/pages/Plataforma'));

const PageFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <TenantProvider>
      <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register/employee" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        {/* Raiz: visitante deslogado vê a página de vendas; logado cai
            direto no dashboard, sem fricção. */}
        <Route element={<ProtectedRoute unauthenticatedElement={<Landing />} />}>
          <Route element={<RequireCompany><Layout /></RequireCompany>}>
            <Route path="/" element={<Dashboard />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/plataforma" element={<PlatformGuard><Plataforma /></PlatformGuard>} />
          <Route path="/ordens/:id/imprimir" element={<RequireCompany><RequireRole allowedRoles={["admin", "attendant"]}><OrdemImprimir /></RequireRole></RequireCompany>} />
          <Route element={<RequireCompany><Layout /></RequireCompany>}>
            <Route path="/ordens" element={<Ordens />} />
            <Route path="/ordens/nova" element={<RequireRole allowedRoles={["admin", "attendant"]}><OrdemForm /></RequireRole>} />
            <Route path="/ordens/:id" element={<OrdemDetalhe />} />
            <Route path="/ordens/:id/editar" element={<RequireRole allowedRoles={["admin", "attendant"]}><OrdemForm /></RequireRole>} />
            <Route path="/clientes" element={<RequireRole allowedRoles={["admin", "attendant"]}><Clientes /></RequireRole>} />
            <Route path="/clientes/:id" element={<RequireRole allowedRoles={["admin", "attendant"]}><ClienteDetalhe /></RequireRole>} />
            <Route path="/equipamentos" element={<RequireRole allowedRoles={["admin", "attendant"]}><Equipamentos /></RequireRole>} />
            <Route path="/financeiro" element={<RequireRole allowedRoles={["admin"]}><Financeiro /></RequireRole>} />
            <Route path="/configuracoes" element={<RequireRole allowedRoles={["admin"]}><Configuracoes /></RequireRole>} />
          </Route>
        </Route>
        <Route path="*" element={<PageNotFound />} />
      </Routes>
      </Suspense>
    </TenantProvider>
  );
};


function App() {

  return (
    <AuthProvider>
      <ErrorBoundary>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </ErrorBoundary>
    </AuthProvider>
  )
}

export default App
