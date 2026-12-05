import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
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
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Dashboard from '@/pages/Dashboard';
import Onboarding from '@/pages/Onboarding';
import Ordens from '@/pages/Ordens';
import OrdemForm from '@/pages/OrdemForm';
import OrdemDetalhe from '@/pages/OrdemDetalhe';
import OrdemImprimir from '@/pages/OrdemImprimir';
import Clientes from '@/pages/Clientes';
import ClienteDetalhe from '@/pages/ClienteDetalhe';
import Equipamentos from '@/pages/Equipamentos';
import Financeiro from '@/pages/Financeiro';
import Configuracoes from '@/pages/Configuracoes';
import Plataforma from '@/pages/Plataforma';
import PlanSettings from '@/components/settings/PlanSettings';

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
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register/employee" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/plataforma" element={<PlatformGuard><Plataforma /></PlatformGuard>} />
          <Route path="/assinatura" element={<RequireCompany allowExpired><Layout /></RequireCompany>}><Route index element={<RequireRole allowedRoles={["admin"]}><PlanSettings /></RequireRole>} /></Route>
          <Route path="/ordens/:id/imprimir" element={<RequireCompany><RequireRole allowedRoles={["admin", "attendant"]}><OrdemImprimir /></RequireRole></RequireCompany>} />
          <Route element={<RequireCompany><Layout /></RequireCompany>}>
            <Route path="/" element={<Dashboard />} />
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
    </TenantProvider>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
